// cr: Abdul MD
// Database main bot (SQLite, automatic JSON agar SQLite maujood nahi hai).

import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { createRequire } from 'module'
import { isDeepStrictEqual } from 'util'

export const DB_DIR = './database/kernel'
export const DB_SUB = {
    logs: path.join(DB_DIR, 'logs'),
    runtime: path.join(DB_DIR, 'runtime'),
    media: path.join(DB_DIR, 'media'),
    backup: path.join(DB_DIR, 'backup-lama'),
    tmp: path.join(DB_DIR, 'tmp'),
    cache: path.join(DB_DIR, 'cache')
}

// ───────── move karein folder purana mein root proyek andar database/ (bohot Road, waqt start) ─────────
// Tamam folder jo created bot waqt walking abhi maujood hai database mein/. Folder purana (mis. session, tmp, temp)
// dipindah automatic taake login WhatsApp aur data purana nahi missing.
function moveDirInto(from, to) {
    try {
        if (!fs.existsSync(from) || !fs.statSync(from).isDirectory()) return
        fs.mkdirSync(path.dirname(to), { recursive: true })
        if (!fs.existsSync(to)) {
            try { fs.renameSync(from, to); return } catch {}
        }
        fs.cpSync(from, to, { recursive: true, force: false })
        fs.rmSync(from, { recursive: true, force: true })
    } catch (e) { console.log(`[ INFO ] Failed moving folder ${from} ke ${to}: ${e.message}`) }
}

function migrateLegacyFolders() {
    const D = (...p) => path.join(DB_DIR, ...p)
    moveDirInto('session', D('session'))
    moveDirInto('backup-session', D('backup-session'))
    moveDirInto('backup-db', D('backup-db'))
    moveDirInto('.file-backups', D('file-backups'))
    moveDirInto('.update-backups', D('update-backups'))
    moveDirInto(path.join('data', 'cache'), D('cache'))
    moveDirInto(path.join('assets', 'fonts', 'Calendar'), D('assets', 'fonts', 'Calendar'))
    moveDirInto(path.join('temp', 'clan_logo'), D('media', 'clan_logo'))
    moveDirInto('.yt-tmp', D('tmp', 'yt'))
    moveDirInto(path.join('storage', 'tmp'), D('tmp'))
    moveDirInto('tmp', D('tmp'))
    moveDirInto('temp', D('tmp'))
    // delete karein folder induk jo empty
    for (const d of ['storage', path.join('assets', 'fonts'), 'assets', 'data']) {
        try { if (fs.existsSync(d) && !fs.readdirSync(d).length) fs.rmdirSync(d) } catch {}
    }
}
// migrasi folder purana turned OFF mein Abdul MD

// ───────── list file ─────────
export const DB_FILES = {
    bot: { file: 'bot.json', space: 2, desc: 'Inti bot: user, Group, premium, ban, owner, Promo, Schedule, afk, reminder, Stats, Activity' },
    rpg: { file: 'rpg.json', space: 2, desc: 'Tamam data RPG: user rpg, game (rpg, guild, bank, market, party, uno, gaple), dungeon, Partner, badge, clan, Tournament' },
    store: { file: 'store.json', space: 2, desc: 'Tamam data Shop: Product, order, Donate, Rent, sociabuzz, panel (Sale panel, server, Seller, Buyer, Action, Role, zanpanel), ledger (History Transaction, Customer, donatur, Money enter karein, rekap Daily, Archive Product & Rent, log Change)' },
    tools: { file: 'tools.json', space: 2, desc: 'Utilitas: Assistant Daily, anime list, Guess karein, Music, Session AI, Role panel' }
}

// key global.kdb -> file. Key jo registered nahi hai enter karein ke bot.json.
const ROUTE = {
    // rpg
    rpgData: 'rpg', dungeon: 'rpg', fun: 'rpg', haimiyaX: 'rpg',
    // Shop
    store: 'store', merchant: 'store', sewa: 'store', sociabuzz: 'store', ledger: 'store', panel: 'store',
    // utilitas
    asisten: 'tools', animelist: 'tools', tebak: 'tools', musik: 'tools', musikuser: 'tools',
    aiSession: 'tools', panelRole: 'tools', ai: 'tools', userCreds: 'tools', nokosTraffic: 'tools',
    gemini: 'tools', geminiIds: 'tools', bota: 'tools', botaIds: 'tools', rstc: 'tools'
}
export const fileOf = (key) => ROUTE[key] || 'bot'
const pathOf = (name) => path.join(DB_DIR, DB_FILES[name].file)

// fill karein start har file (taake structure seedha nazar aa raha hai Complete)
export const DEFAULTS = {
    bot: { users: {}, groups: {}, promosi: {}, autosw: {}, owners: [], premium: {}, banUsers: {}, reminders: [] },
    rpg: { rpgData: { users: {}, chats: {}, settings: {}, simulator: {} }, dungeon: { users: {}, world: null } },
    store: {
        store: { products: {}, orders: {}, seq: 0 },
        merchant: { seq: 0, donations: {}, seen: {} },
        sewa: { rentals: {}, orders: {}, seq: 0 },
        sociabuzz: { trx: {} },
        panel: { seq: 0, sales: {}, servers: {}, sellers: {}, customers: {}, actions: [], roleLog: [], zan: {} },
        ledger: {
            seq: 0,
            totals: { transaksi: 0, lunas: 0, omset: 0, byKind: {} },
            daily: {},
            transactions: {},
            index: {},
            customers: {},
            donors: {},
            incoming: {},
            products: {},
            rentals: {},
            events: []
        }
    },
    tools: { asisten: {}, animelist: { users: {} }, tebak: {}, musik: { tracks: [], manual: [] }, musikuser: { fav: {}, plays: {}, last: {} }, aiSession: {}, panelRole: { reseller: [], admin: [], pt: [], owner: [] }, nokosTraffic: { countries: {} }, gemini: {}, geminiIds: [], bota: {}, botaIds: [], rstc: {} }
}

// ───────── likhein JSON: debounce + atomic + non-blocking ─────────
const writers = new Map()
const hashOf = (s) => crypto.createHash('md5').update(s).digest('hex')

async function flushOne(file) {
    const w = writers.get(file)
    if (!w) return
    w.timer = null
    w.first = 0
    if (w.writing) { w.dirty = true; return }
    w.writing = true
    try {
        const json = JSON.stringify(w.data, null, w.space || undefined)
        const h = hashOf(json)
        if (h === w.hash) return // maujood nahi hai Change, zaroorat nahi hai likh raha hai disk
        const tmp = `${file}.tmp`
        try {
            await fs.promises.writeFile(tmp, json)
            await fs.promises.rename(tmp, file)
        } catch (e) {
            if (e.code !== 'EACCES' && e.code !== 'EPERM') throw e
            await fs.promises.writeFile(file, json)
        }
        w.hash = h
    } catch (e) {
        console.error(`Failed save ${file}:`, e.message)
    } finally {
        w.writing = false
        if (w.dirty) { w.dirty = false; flushOne(file) }
    }
}

// delay & merge karein likhein JSON agar hemat disk
export function scheduleJsonWrite(file, data, { delay = 800, maxWait = 4000, space = 0 } = {}) {
    let w = writers.get(file)
    if (!w) {
        w = { timer: null, first: 0, data, space, hash: '', writing: false, dirty: false }
        writers.set(file, w)
    }
    w.data = data
    w.space = space
    const now = Date.now()
    if (!w.first) w.first = now
    clearTimeout(w.timer)
    const wait = Math.max(0, Math.min(delay, w.first + maxWait - now))
    w.timer = setTimeout(() => flushOne(file), wait)
}

// likhein tamam jo tertunda abhi (waqt bot Dead)
export function flushAllSync() {
    if (pendingDb) flushSqlite()
    if (backend === 'sqlite' && S) { try { S.db.exec('PRAGMA wal_checkpoint(TRUNCATE)') } catch {} }
    for (const [file, w] of writers) {
        if (!w.timer && !w.dirty && !w.writing) continue
        clearTimeout(w.timer)
        w.timer = null
        try {
            const json = JSON.stringify(w.data, null, w.space || undefined)
            const h = hashOf(json)
            if (h !== w.hash) {
                const tmp = `${file}.sync.tmp`
                fs.writeFileSync(tmp, json)
                fs.renameSync(tmp, file)
                w.hash = h
            }
            w.dirty = false
        } catch {}
    }
}

// ═══════════════════════════════════════════════════════════
// STORAGE SQLITE
// Data Fixed Alive mein Memory (global.kdb); jo change ho gaya sirf jagah simpannya: ek file database/haimiya.db.
// Har file logis (bot / rpg / store / tools) dipecah toh Row mein Table kv(f, p, t, v):
// f = Name file logis, p = path JSON (mis. ["users","628xxx@s.whatsapp.net"]), t = 'o' (object) / 'v' (score), v = JSON
// Ek Row per user (blok users[jid]) aur ek Row per entri Table bada (mis. ledger.transactions[id]).
// ═══════════════════════════════════════════════════════════
export const SQLITE_FILE = path.join(DB_DIR, 'haimiya.db')
const _require = createRequire(import.meta.url)

let backend = null // 'sqlite' | 'json' (diputuskan di loadDB)
let S = null // { engine, db, up, del, hashes }
let pendingDb = null
let sqTimer = null
let sqFirst = 0
let sqErrLog = 0
const sqStat = { flushes: 0, lastOkAt: 0, lastMs: 0, lastUp: 0, lastDel: 0, errors: 0, lastErr: '', lastErrAt: 0, startedAt: Date.now() }

export const usingSqlite = () => backend === 'sqlite'
const forcedJson = () => String(global.dbEngine || '').toLowerCase() === 'json'

function findEngine() {
    if (forcedJson()) return null
    // node:sqlite abhi bhi "experimental" mein Node 22: sembunyikan peringatannya sirf
    const emit = process.emitWarning
    process.emitWarning = (w, ...a) => (/sqlite/i.test(String(w?.message || w)) ? undefined : emit.call(process, w, ...a))
    try {
        const { DatabaseSync } = _require('node:sqlite')
        return { name: 'node:sqlite', open: (f) => new DatabaseSync(f) }
    } catch {} finally { process.emitWarning = emit }
    try {
        const Database = _require('better-sqlite3')
        return { name: 'better-sqlite3', open: (f) => new Database(f) }
    } catch {}
    return null
}

function openSqlite() {
    if (S) return S
    const engine = findEngine()
    if (!engine) {
        // file SQLite pehle se maujood hai lekin nahi kar sakte opened: mat chupke se start karein se data empty
        if (fs.existsSync(SQLITE_FILE)) {
            throw new Error(`${SQLITE_FILE} pehle se maujood hai, lekin Engine SQLite available nahi hai${forcedJson() ? ' (global.dbEngine = "json")' : ''}. Use karein Node.js 22.13+ ya run karein: npm i better-sqlite3 (ya move karein file wo agar waqai chahte hain wapas ke JSON).`)
        }
        return null
    }
    let db
    try {
        db = engine.open(SQLITE_FILE)
        db.exec('PRAGMA journal_mode = WAL')
        db.exec('PRAGMA synchronous = NORMAL')
        db.exec('PRAGMA busy_timeout = 5000')
        db.exec('CREATE TABLE IF NOT EXISTS kv (f TEXT NOT NULL, p TEXT NOT NULL, t TEXT NOT NULL, v TEXT NOT NULL, PRIMARY KEY (f, p)) WITHOUT ROWID')
    } catch (e) {
        throw new Error(`Failed! Open nahi ho saka ${SQLITE_FILE}: ${e.message}. File nahi changed. Pulihkan se backup (.restoredb) ya move karein file wo phir run karein repeat.`)
    }
    S = {
        engine: engine.name,
        db,
        hashes: new Map(),
        up: db.prepare('INSERT INTO kv (f, p, t, v) VALUES (?, ?, ?, ?) ON CONFLICT (f, p) DO UPDATE SET t = excluded.t, v = excluded.v'),
        del: db.prepare('DELETE FROM kv WHERE f = ? AND p = ?')
    }
    return S
}

const rowKey = (f, p) => `${f}\u0000${p}`
// blok user (users[jid]) Fixed ek Row; part doosra dipecah pahunch gaya kedalaman 3
const splitDepth = (p) => (p[0] === 'users' ? 2 : 3)
const isSplittable = (v) => {
    if (!isPlain(v) || typeof v.toJSON === 'function') return false
    const proto = Object.getPrototypeOf(v)
    return proto === Object.prototype || proto === null
}

function flatten(f, node, p, out) {
    if (node === undefined || typeof node === 'function') return
    if (isSplittable(node) && p.length < splitDepth(p)) {
        if (p.length) { const ps = JSON.stringify(p); out.set(rowKey(f, ps), { f, p: ps, t: 'o', v: '' }) }
        for (const [k, v] of Object.entries(node)) flatten(f, v, [...p, k], out)
        return
    }
    const v = JSON.stringify(node)
    if (v === undefined) return
    const ps = JSON.stringify(p)
    out.set(rowKey(f, ps), { f, p: ps, t: 'v', v })
}

const ownVal = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined)

function buildTree(list) {
    const items = []
    for (const r of list) {
        let p
        try { p = JSON.parse(r.p) } catch { continue }
        if (Array.isArray(p) && p.length) items.push({ p, r })
    }
    items.sort((a, b) => a.p.length - b.p.length) // induk (penanda 'o') hamesha zyada pehle se anaknya
    const root = {}
    for (const { p, r } of items) {
        let cur = root
        for (let i = 0; i < p.length - 1 && cur; i++) cur = ownVal(cur, p[i])
        if (!isPlain(cur)) continue
        let val
        if (r.t === 'o') val = {}
        else { try { val = JSON.parse(r.v) } catch { continue } }
        Object.defineProperty(cur, p[p.length - 1], { value: val, writable: true, enumerable: true, configurable: true })
    }
    return root
}

/** Read karein tamam Row -> { bot: {...}, rpg: {...}, ... }. Null agar Table abhi bhi empty hai. */
function sqliteLoadAll() {
    const rows = S.db.prepare('SELECT f, p, t, v FROM kv').all()
    S.hashes.clear()
    if (!rows.length) return null
    const byFile = {}
    for (const r of rows) {
        S.hashes.set(rowKey(r.f, r.p), hashOf(r.t + r.v))
        ;(byFile[r.f] ||= []).push(r)
    }
    const out = {}
    for (const [f, list] of Object.entries(byFile)) out[f] = buildTree(list)
    return out
}

/** Likhein difference Memory -> SQLite mein ek Transaction. Melempar error agar Failed (data purana Fixed utuh). */
function sqliteFlushNow(db) {
    const t0 = Date.now()
    const rows = new Map()
    for (const name of Object.keys(DB_FILES)) {
        const { _meta, ...j } = snapshot(name, db)
        flatten(name, j, [], rows)
    }
    const ups = []
    for (const [key, r] of rows) {
        const h = hashOf(r.t + r.v)
        if (S.hashes.get(key) !== h) ups.push([key, r, h])
    }
    const dels = []
    for (const key of S.hashes.keys()) if (!rows.has(key)) dels.push(key)
    if (!ups.length && !dels.length) return

    S.db.exec('BEGIN IMMEDIATE')
    try {
        for (const [, r] of ups) S.up.run(r.f, r.p, r.t, r.v)
        for (const key of dels) { const i = key.indexOf('\u0000'); S.del.run(key.slice(0, i), key.slice(i + 1)) }
        S.db.exec('COMMIT')
    } catch (e) {
        try { S.db.exec('ROLLBACK') } catch {}
        throw e
    }
    for (const [key, , h] of ups) S.hashes.set(key, h)
    for (const key of dels) S.hashes.delete(key)
    sqStat.flushes++
    sqStat.lastOkAt = Date.now()
    sqStat.lastMs = sqStat.lastOkAt - t0
    sqStat.lastUp = ups.length
    sqStat.lastDel = dels.length
}

function scheduleSqlite(db, { delay = 800, maxWait = 4000 } = {}) {
    pendingDb = db
    const now = Date.now()
    if (!sqFirst) sqFirst = now
    clearTimeout(sqTimer)
    sqTimer = setTimeout(flushSqlite, Math.max(0, Math.min(delay, sqFirst + maxWait - now)))
}

function flushSqlite() {
    clearTimeout(sqTimer)
    sqTimer = null
    sqFirst = 0
    const db = pendingDb
    pendingDb = null
    if (!db || backend !== 'sqlite') return
    try {
        sqliteFlushNow(db)
    } catch (e) {
        const now = Date.now()
        sqStat.errors++
        sqStat.lastErr = String(e?.message || e).slice(0, 200)
        sqStat.lastErrAt = now
        if (now - sqErrLog > 60_000) { sqErrLog = now; console.error('[ DB ] Failed! Save nahi ho saka ke SQLite (tried dobara sebentar dobara):', e.message) }
        scheduleSqlite(db, { delay: 5000, maxWait: 5000 })
    }
}

/** Cocokkan fill karein SQLite (read kiya gaya repeat se disk) ke sath fill karein Memory. */
function sqliteMatches(db) {
    const back = sqliteLoadAll() || {}
    for (const name of Object.keys(DB_FILES)) {
        const { _meta, ...want } = snapshot(name, db)
        if (!isDeepStrictEqual(JSON.parse(JSON.stringify(want)), back[name] || {})) return false
    }
    return true
}

/** JSON purana -> SQLite: likhein, verifikasi, naya arsipkan file JSON-. */
function migrateJsonToSqlite(db) {
    sqliteFlushNow(db)
    if (!sqliteMatches(db)) throw new Error('Result verifikasi nahi sama ke sath data asli')
    const stamp = Date.now()
    let moved = 0
    for (const name of Object.keys(DB_FILES)) {
        const f = pathOf(name)
        if (!fs.existsSync(f)) continue
        try {
            fs.mkdirSync(DB_SUB.backup, { recursive: true })
            fs.renameSync(f, path.join(DB_SUB.backup, `${path.basename(f)}.sebelum-sqlite-${stamp}`))
            moved++
        } catch (e) { console.error(`[ DB ] Failed mengarsipkan ${f}:`, e.message) }
    }
    return moved
}

/** Fill karein 4 file logis ke taur par Text JSON (ke liye backup jo portabel). */
export function dbJsonFiles(db = global.kdb) {
    return Object.entries(DB_FILES).map(([name, { file, space }]) => ({
        name, file, json: JSON.stringify(snapshot(name, db), null, space || undefined)
    }))
}

/** Size data mein disk: ek entri haimiya.db (SQLite) ya ek entri per file JSON. */
export function dbDiskSizes() {
    const size = (f) => { try { return fs.statSync(f).size } catch { return 0 } }
    if (backend === 'sqlite') return [{ name: 'sqlite', file: path.basename(SQLITE_FILE), size: size(SQLITE_FILE) + size(`${SQLITE_FILE}-wal`) }]
    return Object.entries(DB_FILES).map(([name, { file }]) => ({ name, file, size: size(path.join(DB_DIR, file)) }))
}

// ───────── info & pengecekan SQLite (used .cekdb) ─────────
const fileSize = (f) => { try { return fs.statSync(f).size } catch { return 0 } }
const fileMtime = (f) => { try { return fs.statSync(f).mtimeMs } catch { return 0 } }
const pragma = (name) => {
    try {
        const r = S.db.prepare(`PRAGMA ${name}`).get()
        return r ? Object.values(r)[0] : null
    } catch { return null }
}
const nodeSqliteOk = () => {
    const emit = process.emitWarning
    process.emitWarning = (w, ...a) => (/sqlite/i.test(String(w?.message || w)) ? undefined : emit.call(process, w, ...a))
    try { _require('node:sqlite'); return true } catch { return false } finally { process.emitWarning = emit }
}
const betterSqliteOk = () => { try { _require('better-sqlite3'); return true } catch { return false } }

/** Summary Condition database: Engine, file, Settings, per file logis, status save karein. */
export function sqliteInfo() {
    const out = {
        backend: backend || 'abhi nahi loaded',
        engineSetting: String(global.dbEngine || 'sqlite'),
        hanyaTerdaftar: onlyRegistered(),
        node: process.version,
        nodeSqlite: nodeSqliteOk(),
        betterSqlite: betterSqliteOk(),
        dir: path.resolve(DB_DIR),
        dirWritable: dirWritable(DB_DIR),
        file: SQLITE_FILE,
        fileSize: fileSize(SQLITE_FILE),
        walSize: fileSize(`${SQLITE_FILE}-wal`),
        shmSize: fileSize(`${SQLITE_FILE}-shm`),
        fileMtime: fileMtime(SQLITE_FILE),
        pendingWrite: !!pendingDb,
        stat: { ...sqStat },
        jsonFiles: Object.entries(DB_FILES).map(([name, { file }]) => {
            const f = path.join(DB_DIR, file)
            return { name, file, size: fileSize(f), mtime: fileMtime(f) }
        }),
        archived: [],
        engine: null,
        pragmas: null,
        tables: [],
        perFile: [],
        totalRows: 0,
        memory: Object.entries(DB_FILES).map(([name]) => ({
            name,
            keys: Object.keys(global.kdb || {}).filter((k) => fileOf(k) === name).length
        }))
    }
    try {
        if (fs.existsSync(DB_SUB.backup)) {
            out.archived = fs.readdirSync(DB_SUB.backup)
                .filter((n) => /sebelum-sqlite/.test(n))
                .map((n) => ({ name: n, size: fileSize(path.join(DB_SUB.backup, n)) }))
        }
    } catch {}
    if (backend !== 'sqlite' || !S) return out
    out.engine = S.engine
    out.pragmas = {
        journal_mode: pragma('journal_mode'),
        synchronous: pragma('synchronous'),
        busy_timeout: pragma('busy_timeout'),
        page_size: pragma('page_size'),
        page_count: pragma('page_count'),
        freelist_count: pragma('freelist_count'),
        encoding: pragma('encoding'),
        user_version: pragma('user_version'),
        wal_autocheckpoint: pragma('wal_autocheckpoint')
    }
    try {
        out.tables = S.db.prepare("SELECT name, type FROM sqlite_master WHERE type IN ('table','index') ORDER BY type, name").all()
        out.perFile = S.db.prepare('SELECT f, COUNT(*) AS rows, COALESCE(SUM(LENGTH(v)), 0) AS bytes FROM kv GROUP BY f ORDER BY f').all()
        out.totalRows = out.perFile.reduce((a, r) => a + Number(r.rows), 0)
    } catch (e) { out.queryError = e.message }
    out.hashRows = S.hashes.size
    return out
}

/** Row Biggest mein Table kv (ke liye search karein data jo membengkak). */
export function sqliteBiggest(limit = 10) {
    if (backend !== 'sqlite' || !S) return []
    return S.db.prepare('SELECT f, p, LENGTH(v) AS bytes FROM kv ORDER BY bytes DESC LIMIT ?').all(Math.max(1, Math.min(30, limit | 0 || 10)))
}

/** Table bada per Group (path depth 1) — Amount Row & Size. */
export function sqliteGroups() {
    if (backend !== 'sqlite' || !S) return []
    const rows = S.db.prepare('SELECT f, p, LENGTH(v) AS bytes FROM kv').all()
    const agg = new Map()
    for (const r of rows) {
        let top = '?'
        try { top = JSON.parse(r.p)[0] ?? '(root)' } catch {}
        const k = `${r.f}.${top}`
        const a = agg.get(k) || { key: k, rows: 0, bytes: 0 }
        a.rows++
        a.bytes += Number(r.bytes) || 0
        agg.set(k, a)
    }
    return [...agg.values()].sort((a, b) => b.bytes - a.bytes)
}

/** PRAGMA quick_check / integrity_check. */
export function sqliteIntegrity(full = false) {
    if (backend !== 'sqlite' || !S) throw new Error('SQLite Active nahi hai')
    const t0 = Date.now()
    const rows = S.db.prepare(`PRAGMA ${full ? 'integrity_check' : 'quick_check'}`).all()
    const res = rows.map((r) => String(Object.values(r)[0]))
    return { ok: res.length === 1 && res[0] === 'ok', result: res.slice(0, 10), ms: Date.now() - t0, mode: full ? 'integrity_check' : 'quick_check' }
}

/** Save karein Change tertunda abhi, phir bandingkan Memory ke sath fill karein file mein disk. */
export function sqliteVerify(db = global.kdb) {
    if (backend !== 'sqlite' || !S) throw new Error('SQLite Active nahi hai')
    const t0 = Date.now()
    if (pendingDb) flushSqlite()
    const sama = sqliteMatches(db)
    return { sama, ms: Date.now() - t0 }
}

/** Paksa save karein abhi. */
export function sqliteFlushForce(db = global.kdb) {
    if (backend !== 'sqlite' || !S) throw new Error('SQLite Active nahi hai')
    const t0 = Date.now()
    sqliteFlushNow(db)
    return { ms: Date.now() - t0 }
}

/** WAL checkpoint (merge karein file -wal ke haimiya.db). */
export function sqliteCheckpoint() {
    if (backend !== 'sqlite' || !S) throw new Error('SQLite Active nahi hai')
    const before = fileSize(`${SQLITE_FILE}-wal`)
    const r = S.db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').get() || {}
    return { before, after: fileSize(`${SQLITE_FILE}-wal`), busy: r.busy, log: r.log, checkpointed: r.checkpointed }
}

/** Rapikan file (VACUUM + optimize). Dhyaan se: zaroorat hai Space disk sebesar file database. */
export function sqliteVacuum() {
    if (backend !== 'sqlite' || !S) throw new Error('SQLite Active nahi hai')
    if (pendingDb) flushSqlite()
    const before = fileSize(SQLITE_FILE) + fileSize(`${SQLITE_FILE}-wal`)
    S.db.exec('VACUUM')
    try { S.db.exec('PRAGMA optimize') } catch {}
    try { S.db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').get() } catch {}
    const after = fileSize(SQLITE_FILE) + fileSize(`${SQLITE_FILE}-wal`)
    return { before, after }
}


// ───────── save karein ─────────
const hooks = new Set() // dipanggil ke baad maujood hai Change (used ledger Shop)
export const onDbChange = (fn) => hooks.add(fn)
let hookTimer = null

const metaOf = (name) => ({ file: DB_FILES[name].file, fungsi: DB_FILES[name].desc, updated: new Date().toISOString() })

// ───────── sirf user Registered jo save hota hai ─────────
// Rules: data user (rpgData.users) sirf likha gaya ke disk agar ho chuka .daftar (registered === true).
// User jo abhi nahi list Fixed sakta use karta hai bot (datanya Alive mein Memory), lekin nahi enter karein database.
// OFF karein ke zariye config.js: global.hanyaTerdaftar = false
const onlyRegistered = () => global.hanyaTerdaftar !== false
const isRegisteredUser = (u) => !!u && typeof u === 'object' && u.registered === true

function registeredOnly(users) {
    const out = {}
    for (const [jid, u] of Object.entries(users || {})) if (isRegisteredUser(u)) out[jid] = u
    return out
}

// score sahi wala-sahi likha gaya ke disk ke liye ek key global.kdb
function persistValue(key, value) {
    if (key === 'rpgData' && onlyRegistered() && value && typeof value === 'object' && value.users && typeof value.users === 'object') {
        return { ...value, users: registeredOnly(value.users) }
    }
    return value
}

// ───────── arrangement per user ─────────
// Mein Memory (global.kdb) structure purana dipertahankan taake tamam plugin Fixed Road. Mein DISK, data har
// user dikumpulkan toh ek blok per user mein part "users" har file, nahi bercampur ke sath user doosra:
//
//   "users": {
//     "628xxx@s.whatsapp.net": {
// "name": "...", "level": 5, "premium": false, ... <- data main user (flat)
// "extra": { "dungeon": {...}, "anime": {...} } <- Table doosra ka user wo
//     },
//     "628yyy@s.whatsapp.net": { ... }
//   }
//
// base : Table main user (isinya toh field flat mein blok user)
// tables : Table doosra jo kuncinya id user -> enter karein ke users[id].extra[Name]
// File purana (baghair "users" mein level upar) Fixed terbaca, phir automatic save hota hai repeat mein arrangement naya.
const USER_LAYOUT = {
    bot: { base: ['users'], tables: { premium: ['premium'], ban: ['banUsers'], afk: ['afk'] } },
    rpg: { base: ['rpgData', 'users'], tables: { dungeon: ['dungeon', 'users'], rpg_haimiya: ['rpgData', 'bridge', 'game', 'rpg'] } },
    tools: {
        base: null,
        tables: {
            anime: ['animelist', 'users'],
            musik_fav: ['musikuser', 'fav'],
            musik_terakhir: ['musikuser', 'last'],
            asisten: ['asisten'],
            gemini: ['gemini'],
            bota: ['bota']
        }
    },
    store: {
        base: null,
        tables: {
            pelanggan: ['ledger', 'customers'], donatur: ['ledger', 'donors'],
            pembeli_panel: ['panel', 'customers'], penjual_panel: ['panel', 'sellers']
        }
    }
}

// key berupa Number sirf ('628xxx') digabung ke blok jid wohi ('628xxx@s.whatsapp.net')
const rowId = (id) => (/^\d{5,}$/.test(id) ? `${id}@s.whatsapp.net` : id)
const isPlain = (v) => !!v && typeof v === 'object' && !Array.isArray(v)
const getPath = (o, p) => p.reduce((a, k) => (a == null ? undefined : a[k]), o)

// copy karein rantai object mein sepanjang path (data asli mein Memory ijazat nahi hai changed)
function withoutPath(obj, p) {
    const out = { ...obj }
    if (p.length === 1) { delete out[p[0]]; return out }
    if (isPlain(out[p[0]])) out[p[0]] = withoutPath(out[p[0]], p.slice(1))
    return out
}

function withPath(obj, p, value) {
    const out = { ...obj }
    if (p.length === 1) { out[p[0]] = value; return out }
    out[p[0]] = withPath(isPlain(out[p[0]]) ? out[p[0]] : {}, p.slice(1), value)
    return out
}

// Memory -> disk
function toDiskLayout(name, snap) {
    const L = USER_LAYOUT[name]
    if (!L) return snap

    let rest = snap
    const rows = {}
    const row = (id) => (rows[id] ||= {})

    const base = L.base ? getPath(snap, L.base) : null
    if (L.base && isPlain(base) && Object.values(base).every(isPlain)) {
        for (const [id, u] of Object.entries(base)) Object.assign(row(id), u)
        rest = withoutPath(rest, L.base)
    }

    for (const [field, path] of Object.entries(L.tables)) {
        const tbl = getPath(snap, path)
        if (!isPlain(tbl)) continue
        // key jo ho chuka shaped jid processed pehle; sisanya digabung ke jid wohi agar nahi bentrok
        const entries = Object.entries(tbl).sort(([a], [b]) => (rowId(a) === a ? 0 : 1) - (rowId(b) === b ? 0 : 1))
        for (const [id, v] of entries) {
            let rid = rowId(id)
            if (rid !== id && rows[rid]?.extra && field in rows[rid].extra) rid = id
            const r = row(rid)
            ;(r.extra ||= {})[field] = v
            if (rid !== id) (r.extra.kunci ||= {})[field] = id // save karein key asli taake sakta returned exact
        }
        rest = withoutPath(rest, path)
    }

    const { _meta, ...others } = rest
    return { _meta, users: rows, ...others }
}

// disk -> Memory
function fromDiskLayout(name, j) {
    const L = USER_LAYOUT[name]
    if (!L || !isPlain(j.users)) return j

    const rows = j.users
    let rest = { ...j }
    delete rest.users

    if (L.base) {
        const baseTbl = { ...(getPath(rest, L.base) || {}) }
        for (const [id, r] of Object.entries(rows)) {
            if (!isPlain(r)) continue
            const { extra, ...u } = r
            if (Object.keys(u).length) baseTbl[id] = u
        }
        rest = withPath(rest, L.base, baseTbl)
    }

    for (const [field, path] of Object.entries(L.tables)) {
        const tbl = { ...(getPath(rest, path) || {}) }
        let n = 0
        for (const [id, r] of Object.entries(rows)) {
            if (isPlain(r) && isPlain(r.extra) && field in r.extra) { tbl[r.extra.kunci?.[field] ?? id] = r.extra[field]; n++ }
        }
        if (n) rest = withPath(rest, path, tbl)
    }
    return rest
}

// fill karein ek file = tamam key global.kdb jo diarahkan file mein wo
function snapshot(name, db) {
    const out = { _meta: metaOf(name) }
    for (const k of Object.keys(db)) if (fileOf(k) === name) out[k] = persistValue(k, db[k])
    return toDiskLayout(name, out)
}

function writeAll(db) {
    if (backend === 'sqlite') return scheduleSqlite(db)
    for (const name of Object.keys(DB_FILES)) {
        scheduleJsonWrite(pathOf(name), { toJSON: () => snapshot(name, db) }, { space: DB_FILES[name].space })
    }
}

export function saveDB(db) {
    writeAll(db)
    if (hookTimer || !hooks.size) return
    hookTimer = setTimeout(() => {
        hookTimer = null
        let changed = false
        for (const fn of hooks) { try { if (fn(db)) changed = true } catch (e) { console.error('[db] hook Failed:', e?.message || e) } }
        if (changed) writeAll(db)
    }, 150)
    hookTimer.unref?.()
}

// ───────── folder ─────────
function dirWritable(dir) {
    try {
        fs.mkdirSync(dir, { recursive: true })
        const probe = path.join(dir, `.w${process.pid}`)
        fs.writeFileSync(probe, '1')
        fs.unlinkSync(probe)
        return true
    } catch {
        return false
    }
}

export function ensureWritableDir(dir = DB_DIR) {
    if (dirWritable(dir)) return true
    try { fs.chmodSync(dir, 0o777) } catch {}
    if (dirWritable(dir)) { console.log(`[ INFO ] Permission folder ${dir} fixed (chmod).`); return true }
    try {
        const backup = `${dir}.old-${Date.now()}`
        fs.renameSync(dir, backup)
        fs.mkdirSync(dir, { recursive: true })
        for (const f of fs.readdirSync(backup)) { try { fs.cpSync(path.join(backup, f), path.join(dir, f), { recursive: true }) } catch {} }
        if (dirWritable(dir)) { console.log(`[ INFO ] Folder ${dir} created repeat. Fill karein purana maujood hai mein ${backup}`); return true }
    } catch {}
    console.error(`[ ERROR ] Folder ${dir} nahi kar sakte likha gaya. Change karein permission- ke zariye panel (chmod 777) ya delete karein phir ke liye repeat folder wo.`)
    return false
}

export function ensureDbDirs() {
    ensureWritableDir(DB_DIR)
    for (const d of Object.values(DB_SUB)) { try { fs.mkdirSync(d, { recursive: true }) } catch {} }
}

// ───────── read karein ─────────
function readJson(file) {
    if (!fs.existsSync(file)) return null
    try {
        const raw = fs.readFileSync(file, 'utf8')
        return raw.trim() ? JSON.parse(raw) : {}
    } catch (e) {
        // mat pahunch gaya file damaged tertimpa file empty: amankan pehle
        const bad = `${file}.rusak-${Date.now()}`
        try { fs.renameSync(file, bad); console.error(`[ DB ] ${file} damaged (${e.message}). Copied ke ${bad}`) } catch {}
        return null
    }
}

// move karein file purana database mein/backup-purana/
function archive(file) {
    try {
        fs.mkdirSync(DB_SUB.backup, { recursive: true })
        let dest = path.join(DB_SUB.backup, path.basename(file))
        if (fs.existsSync(dest)) dest = `${dest}.${Date.now()}`
        fs.renameSync(file, dest)
    } catch (e) { console.error(`[ DB ] Failed mengarsipkan ${file}:`, e.message) }
}

// file Version purana -> key mein global.kdb
const LEGACY = [
    ['asisten.json', 'asisten'], ['activity.json', 'activity'], ['tebak.json', 'tebak'],
    ['animelist.json', 'animelist'], ['musik.json', 'musik'], ['musikuser.json', 'musikuser'],
    ['ai-session.json', 'aiSession'], ['panelrole.json', 'panelRole']
]

function migrateLegacy(data, freshFiles) {
    let moved = 0
    const put = (key, value, replaceEmpty = true) => {
        const fresh = freshFiles.has(fileOf(key))
        if (data[key] === undefined || (replaceEmpty && fresh)) data[key] = value
    }

    // db.json purana (ek file bada) -> broken file mein per Function
    const oldDb = path.join(DB_DIR, 'db.json')
    const old = readJson(oldDb)
    if (old && typeof old === 'object') {
        for (const [k, v] of Object.entries(old)) put(k, v)
        archive(oldDb); moved++
    }

    for (const [f, key] of LEGACY) {
        const full = path.join(DB_DIR, f)
        const j = readJson(full)
        if (j === null) continue
        put(key, j)
        archive(full); moved++
    }

    // plugin dungeon purana likh raha hai user.json & dungeon.json folder mein main
    const dg = (data.dungeon && typeof data.dungeon === 'object') ? data.dungeon : { users: {}, world: null }
    let dgTouched = false
    for (const [f, field] of [['user.json', 'users'], ['dungeon.json', 'world']]) {
        const full = path.join('.', f)
        const j = readJson(full)
        if (j === null) continue
        if (!dg[field] || !Object.keys(dg[field]).length) dg[field] = j
        archive(full); moved++; dgTouched = true
    }
    if (dgTouched) data.dungeon = dg

    // file doosra folder mein database jo dipindah ke subfolder neat
    const relocate = [
        ['command.log', DB_SUB.logs], ['restart.json', DB_SUB.runtime],
        ['livenet-spotifylive-tunnel-url.txt', DB_SUB.runtime], ['livenet-pinlive-tunnel-url.txt', DB_SUB.runtime],
        ['livenet-ytlive-tunnel-url.txt', DB_SUB.runtime], ['intro', DB_SUB.media]
    ]
    for (const [name, dir] of relocate) {
        const from = path.join(DB_DIR, name)
        const to = path.join(dir, name)
        try { if (fs.existsSync(from) && !fs.existsSync(to)) { fs.mkdirSync(dir, { recursive: true }); fs.renameSync(from, to) } } catch {}
    }
    // Photo intro Group: update karein path jo Saved mein data Group
    for (const g of Object.values(data.groups || {})) {
        const img = g?.intro?.image
        if (typeof img === 'string' && /database[\\/]intro[\\/]/.test(img)) g.intro.image = img.replace(/database([\\/])intro/, 'database$1media$1intro')
    }
    return moved
}

const clone = (o) => JSON.parse(JSON.stringify(o))

/**
 * Database purana sakta contains user jo abhi nahi list. Taake nahi missing chupke se waqt Rules "sirf jo Registered"
 * start karein valid hai, wo log removed se data Active aur COPIED pehle database mein/backup-purana/user-abhi nahi-list-<waktu>.json.
 */
function archiveUnregistered(data) {
    if (!onlyRegistered()) return 0
    const users = data.rpgData?.users
    if (!users || typeof users !== 'object') return 0

    const dropped = {}
    for (const [jid, u] of Object.entries(users)) {
        if (isRegisteredUser(u)) continue
        dropped[jid] = u
        delete users[jid]
    }
    const n = Object.keys(dropped).length
    if (!n) return 0

    try {
        fs.mkdirSync(DB_SUB.backup, { recursive: true })
        const dest = path.join(DB_SUB.backup, `user-belum-daftar-${Date.now()}.json`)
        fs.writeFileSync(dest, JSON.stringify(dropped))
        console.log(`[ DB ] ${n} user abhi registered nahi hai nahi shamil hon save hota hai dobara. Arsipnya: ${dest}`)
    } catch (e) {
        console.error('[ DB ] Failed mengarsipkan user abhi registered nahi hai:', e.message)
    }
    return n
}

/** Read karein tamam file database, merge karein toh ek object, migrasikan file purana agar maujood hai. */
export function loadDB() {
    ensureDbDirs()
    // SQLite agar Available (error fatal dilempar ke initDatabase); agar tabelnya abhi bhi empty hai, read karein JSON purana pehle
    backend = 'json'
    let fromSql = null
    if (openSqlite()) { backend = 'sqlite'; fromSql = sqliteLoadAll() }
    loadDB.needsMigration = backend === 'sqlite' && !fromSql
    const data = {}
    const freshFiles = new Set()
    for (const name of Object.keys(DB_FILES)) {
        const j = fromSql ? fromSql[name] : readJson(pathOf(name))
        if (!j) continue
        if (j._meta?.fresh) freshFiles.add(name)
        delete j._meta
        for (const [k, v] of Object.entries(fromDiskLayout(name, j))) data[k] = v
    }
    const moved = migrateLegacy(data, freshFiles)
    loadDB.archivedUnregistered = archiveUnregistered(data)
    // lengkapi structure start baghair menimpa data jo maujood hai
    for (const name of Object.keys(DEFAULTS)) {
        for (const [k, v] of Object.entries(DEFAULTS[name])) if (data[k] === undefined) data[k] = clone(v)
    }
    loadDB.migrated = moved
    return data
}

/** Siapkan global.kdb (Proxy: assign key -> automatic Saved). */
export function initDatabase() {
    let data
    try {
        data = loadDB()
    } catch (e) {
        console.error(`[ DB ] ${e.message}`)
        process.exit(1)
    }
    global.kdb = new Proxy(data, {
        set(target, property, value) {
            target[property] = value
            saveDB(target)
            return true
        }
    })

    if (backend === 'sqlite') {
        if (loadDB.needsMigration) {
            try {
                const moved = migrateJsonToSqlite(data)
                console.log(`[ DB ] Database dipindah ke SQLite (${S.engine}): ${SQLITE_FILE}${moved ? `. ${moved} file JSON purana diarsipkan ke ${DB_SUB.backup}` : ''}`)
            } catch (e) {
                // Safe: file JSON abhi nahi disentuh, use karein JSON jaise pehle wala
                console.error(`[ DB ] Migrasi ke SQLite Failed (${e.message}). Fixed use karta hai JSON.`)
                try { S.db.exec('DELETE FROM kv') } catch {}
                S.hashes.clear()
                backend = 'json'
            }
        } else {
            console.log(`[ DB ] SQLite (${S.engine}): ${S.hashes.size} Row loaded se ${SQLITE_FILE}`)
        }
    }
    saveDB(data) // likhein structure naya (aur Result migrasi) seedha
}

/**
 * Read karein file json purana folder mein ./data (Version pehle tamam data dipindah database mein/), phir arsipkan ke
 * database/backup-purana/. Returning isinya, ya `fallback` agar file maujood nahi hai.
 */
export function legacyJson(file, fallback = null) {
    const full = path.join('.', 'data', file)
    const j = readJson(full)
    if (j === null) return fallback
    archive(full)
    return j
}

/**
 * Data ek Feature jo Alive mein global.kdb[key] (Saved automatic file mein database ke mutabiq ROUTE).
 * const { data, save } = liveDoc('rstc', {}, 'rstc.json', transformLama?)
 * `data` hamesha menunjuk ke data database Latest (Safe agarche database abhi ready nahi hai / loaded repeat).
 * Agar maujood hai file purana ./data/<legacyFile>, isinya moved bohot database mein phir file lamanya diarsipkan.
 */
export function liveDoc(key, fallback = {}, legacyFile = null, transform = null) {
    let migrated = false
    const target = () => {
        if (!global.kdb) return fallback
        if (global.kdb[key] === undefined) global.kdb[key] = clone(fallback)
        if (!migrated && legacyFile) {
            migrated = true
            let old = legacyJson(legacyFile, null)
            if (old && typeof old === 'object') {
                if (transform) old = transform(old)
                Object.assign(global.kdb[key], old)
                saveDB(global.kdb)
            }
        }
        return global.kdb[key]
    }
    const data = new Proxy(Array.isArray(fallback) ? [] : {}, {
        get: (_, p) => { const o = target(); const v = Reflect.get(o, p); return typeof v === 'function' ? v.bind(o) : v },
        set: (_, p, v) => { const ok = Reflect.set(target(), p, v); if (global.kdb) saveDB(global.kdb); return ok },
        has: (_, p) => p in target(),
        deleteProperty: (_, p) => { const ok = Reflect.deleteProperty(target(), p); if (global.kdb) saveDB(global.kdb); return ok },
        ownKeys: () => Reflect.ownKeys(target()),
        getOwnPropertyDescriptor: (_, p) => { const d = Reflect.getOwnPropertyDescriptor(target(), p); return d ? { ...d, configurable: true } : undefined }
    })
    return { data, save: () => { if (global.kdb) saveDB(global.kdb) } }
}

/**
 * Storage chota per Feature andar global.kdb (pengganti file json khud).
 * const s = docStore('Guess karein', {}) s.get() -> object s.save() -> save karein
 * Safe dipanggil pehle database Ready: score read kiya gaya repeat har get().
 */
export function docStore(key, fallback = {}) {
    const get = () => {
        if (!global.kdb) return fallback
        if (global.kdb[key] === undefined) global.kdb[key] = fallback
        return global.kdb[key]
    }
    return {
        get,
        set: (v) => { if (global.kdb) global.kdb[key] = v; return v },
        save: () => { if (global.kdb) saveDB(global.kdb) },
        flush: () => { if (global.kdb) saveDB(global.kdb) }
    }
}


// ═══════════════════════════════════════════════════════════
// RPG ABDUL MD — katalog & logika saath (shop, buy, sell, inv, cook, craft, quest, claimquest)
// Data user Fixed mein rpgDb[jid] (database/rpg.json -> rpgData.bridge.game.rpg), jo ho chuka
// tersambung Account mein user Abdul MD (coin = money, bank = bank, exp = exp, level = level, hp = health).
// ═══════════════════════════════════════════════════════════

// key Day (YYYYMMDD) ke liye reset quest Daily
const todayKey = () => {
    const d = new Date()
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
}

// ── katalog Shop (shop / buy) ──
export const SHOP = {
    weapon: {
        title: 'Weapon ⚔️',
        items: { 'pedang kayu': 500, 'belati baja': 1000, 'busur elven': 1200 }
    },
    armor: {
        title: 'Armor 🛡️',
        items: { 'tameng kayu': 600, 'armor kulit': 900 }
    },
    potion: {
        title: 'Potion 🧪',
        items: { ramuan: 150, elixirlife: 750 }
    },
    material: {
        title: 'Material 🧱',
        items: { tulang: 80, kulit: 80, daging: 60 }
    },
    key: {
        title: 'Key Item 🔑',
        items: { kunci: 300 }
    },
    mystic: {
        title: 'Mystic ✨',
        items: { scrollclass: 500, stonebless: 350, essencexp: 400, spiritcore: 1000 }
    },
    mount: {
        title: 'Pet & Mount 🐾',
        items: { kuda: 2000 }
    }
}
export const SHOP_ALIAS = { weapon: 'weapon', senjata: 'weapon', armor: 'armor', potion: 'potion', ramuan: 'potion', material: 'material', bahan: 'material', key: 'key', keyitem: 'key', kunci: 'key', mystic: 'mystic', mount: 'mount', pet: 'mount', petmount: 'mount' }

export const priceOf = (name) => {
    for (const cat of Object.values(SHOP)) if (cat.items[name] !== undefined) return cat.items[name]
    return undefined
}

// item Shop ke sath Effect sirf (nahi enter karein inventory); sisanya enter karein inv
export function applyPurchase(u, item) {
    switch (item) {
        case 'scrollclass': u.class = null; return 'Class-mu direset. Select karein class naya ke sath *class*.'
        case 'stonebless': u.buff = 'atk+10%'; return 'Buff *atk+10%* Active.'
        case 'essencexp': return { exp: 500, text: '+500 EXP.' }
        case 'spiritcore': u.spirit = 'phoenix'; return 'Roh *phoenix* menyertaimu.'
        case 'elixirlife': u.death = false; return 'Status Death deleted.'
        default: u.inv.push(item); return ''
    }
}

// Price Sell karein ke System (maujood nahi hai mein Table = 100)
export const SELL_PRICE = {
    daging: 40, kulit: 40, tulang: 40, gandum: 30, apel: 30,
    armor: 250, ramuan: 60, kunci: 120, fragmen: 50
}
export const sellPrice = (item) => {
    const k = String(item).toLowerCase()
    if (SELL_PRICE[k] !== undefined) return SELL_PRICE[k]
    if (k.startsWith('masakan:')) return 150
    const shop = priceOf(k)
    if (shop !== undefined) return Math.max(10, Math.floor(shop * 0.4))
    return 100
}

// ── Recipe cook ──
// Material 'Fish' cocok ke sath tamam item starts with "Fish " (Result .fish); 'air' hamesha Available
export const RECIPES = {
    supikan: { need: [{ match: 'Fish', prefix: true }], free: ['air'], label: 'Fish + air' },
    nasiherba: { need: [{ match: 'gandum' }, { match: 'herba' }], free: [], label: 'Rice (gandum Result .farm) + herba' }
}

// ── quest Daily (change ho gaya har roz) ──
const QUEST_POOL = [
    { item: 'Meat', jumlah: 2, coin: 300, exp: 200 },
    { item: 'Leather', jumlah: 2, coin: 320, exp: 200 },
    { item: 'Bone', jumlah: 2, coin: 340, exp: 220 }
]
export const questToday = () => QUEST_POOL[todayKey() % QUEST_POOL.length]

/**
 * Used ki taraf se .quest aur .claimquest: show karein progres Daily Quest; agar Material ho chuka Complete,
 * Mission seedha completed & Reward diklaim (jaise Version Abdul MD).
 */
export async function questRun(A) {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg, giveExp } = A
    initRpgUser(sender, pushname)
    const u = rpgDb[sender]
    const q = (u.quest = u.quest && typeof u.quest === 'object' ? u.quest : { dailyDone: false })
    const today = todayKey()
    if (q.day !== today) { q.day = today; q.dailyDone = false }

    const misi = questToday()
    const count = u.inv.filter(i => i === misi.item).length

    if (q.dailyDone) return reply('📜 Aap pehle hi complete kar raha hai quest Daily aaj!\nAaya dobara kal.')

    if (count < misi.jumlah) {
        return reply(`📜 *Daily Quest:*\n🎯 Collect karein ${misi.jumlah} *${misi.item}*\n🎁 Reward: ${misi.coin} Coins & ${misi.exp} exp\n\nProgress: ${count}/${misi.jumlah}\nHasil karein ke zariye *hunt*, phir *claimquest* waqt ho chuka Complete.`)
    }

    let sisa = misi.jumlah
    u.inv = u.inv.filter(i => {
        if (i === misi.item && sisa > 0) { sisa--; return false }
        return true
    })
    u.coin += misi.coin
    q.dailyDone = true
    saveRpg()
    await giveExp(misi.exp)
    return reply(`🎉 *Quest Daily Complete!*\n+${misi.coin} 💰\n+${misi.exp} ⭐ EXP\n\nKal hoga maujood hai Mission naya!`)
}

// ── helper inventory (array string) ──
export const invCount = (u, name) => u.inv.filter(i => String(i).toLowerCase() === String(name).toLowerCase()).length
export function invTake(u, name, n = 1) {
    let left = n
    u.inv = u.inv.filter(i => {
        if (left > 0 && String(i).toLowerCase() === String(name).toLowerCase()) { left--; return false }
        return true
    })
    return n - left
}
export function invSummary(u) {
    const map = new Map()
    for (const i of u.inv) map.set(i, (map.get(i) || 0) + 1)
    // support format purana [{Name, Amount}]
    if (Array.isArray(u.inventory)) for (const it of u.inventory) if (it?.nama) map.set(it.nama, (map.get(it.nama) || 0) + (Number(it.jumlah) || 1))
    return [...map.entries()]
}

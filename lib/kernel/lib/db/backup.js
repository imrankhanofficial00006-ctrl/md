// cr: Abdul MD
// Backup aur restore database.

import fs from 'fs'
import path from 'path'
import { DB_DIR, DB_FILES, DEFAULTS, SQLITE_FILE, fileOf, flushAllSync, saveDB, usingSqlite, dbJsonFiles, dbDiskSizes } from './database.js'
import { createZip } from '../core/file.js'

export const BACKUP_DIR = './database/kernel/backup-db'
export const BACKUP_MAX_MB = 90            // Limit Safe send karein Document WhatsApp
export const INTERVAL_MIN = 5              // minute
export const INTERVAL_MAX = 43200          // minute (30 Day)
export const KEEP_MAX = 50

// folder jo nahi shamil hon dibackup (Archive Version purana & file temporary)
const SKIP_ROOT = new Set(['backup-lama', 'runtime'])
// file SQLite nahi copied raw (sakta nahi konsisten waqt bot Road); backup contains JSON Result ekspor
const SQLITE_BASE = path.basename(SQLITE_FILE)
const isSqliteFile = (name) => name === SQLITE_BASE || name === `${SQLITE_BASE}-wal` || name === `${SQLITE_BASE}-shm`
const WIB = 7 * 36e5

export const wibStamp = (t = Date.now()) => new Date(t + WIB).toISOString().slice(0, 16).replace('T', ' ')

// ───────── Settings ─────────
const BASE = { on: false, intervalMenit: 60, kirimKe: 'owner', simpanLokal: true, maksLokal: 10 }

/** config.js (global.Feature.autoBackup) ditimpa Settings se command (global.kdb.Feature.backupCfg). */
export function getBackupConfig() {
    return { ...BASE, ...(global.fitur?.autoBackup || {}), ...(global.kdb?.fitur?.backupCfg || {}) }
}

export function setBackupConfig(patch) {
    if (!global.kdb) throw new Error('Database abhi ready nahi hai')
    const fitur = (global.kdb.fitur ||= {})
    fitur.backupCfg = { ...(fitur.backupCfg || {}), ...patch }
    saveDB(global.kdb)
    return getBackupConfig()
}

export function resetBackupConfig() {
    if (global.kdb?.fitur?.backupCfg) {
        delete global.kdb.fitur.backupCfg
        saveDB(global.kdb)
    }
    return getBackupConfig()
}

export const lastBackupAt = () => Number(global.kdb?.fitur?.backupLast) || 0

export function markBackupNow() {
    if (!global.kdb) return
    const fitur = (global.kdb.fitur ||= {})
    fitur.backupLast = Date.now()
    saveDB(global.kdb)
}

// ───────── ke liye zip ─────────
function collect(dir, base = '') {
    const out = []
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (!base && SKIP_ROOT.has(e.name)) continue
        if (!base && isSqliteFile(e.name)) continue
        if (e.name.endsWith('.tmp')) continue
        const rel = base ? `${base}/${e.name}` : e.name
        const full = path.join(dir, e.name)
        if (e.isDirectory()) out.push(...collect(full, rel))
        else if (e.isFile()) out.push({ name: `database/kernel/${rel}`, data: fs.readFileSync(full), date: fs.statSync(full).mtime })
    }
    return out
}

/** Zip fill karein folder database/ (data Latest dipaksa likha hua ke disk pehle). Null agar maujood nahi hai jo dibackup. */
export function buildDbZip(prefix = 'database') {
    flushAllSync()
    const dir = path.join(process.cwd(), DB_DIR)
    if (!fs.existsSync(dir)) return null
    const files = collect(dir)
    // database SQLite: fill karein 4 file logis likha gaya ke taur par JSON (format sama ke sath Version JSON, restore Fixed sama)
    if (usingSqlite()) {
        for (const f of dbJsonFiles()) files.push({ name: `database/kernel/${f.file}`, data: Buffer.from(f.json), date: new Date() })
    }
    if (!files.length) return null

    const zip = createZip(files)
    const stamp = wibStamp().replace(' ', '_').replace(':', '-')
    const bot = String(global.namebot || 'bot').replace(/[^\w.-]+/g, '_')
    return {
        zip,
        files: files.length,
        mb: zip.length / 1048576,
        stamp,
        fileName: `${prefix}_${bot}_${stamp}.zip`
    }
}

// ───────── salinan local ─────────
export function listLocalBackups() {
    try {
        return fs.readdirSync(BACKUP_DIR)
            .filter((n) => n.endsWith('.zip'))
            .map((name) => {
                const st = fs.statSync(path.join(BACKUP_DIR, name))
                return { name, size: st.size, mtime: st.mtimeMs }
            })
            .sort((a, b) => b.mtime - a.mtime)
    } catch {
        return []
    }
}

/** Search karein backup local ke zariye Number urut (1 = Latest) ya Name file exact. Nahi received path. */
export function resolveBackup(arg) {
    const list = listLocalBackups()
    const key = String(arg || '').trim()
    if (!key) return null
    if (/^\d+$/.test(key)) return list[Number(key) - 1] || null
    return list.find((b) => b.name === key) || null
}

export const backupPath = (name) => path.join(BACKUP_DIR, path.basename(name))

/** Save karein zip ke ./backup-db phir buang jo sab se purana agar melebihi `keep`. */
export function saveLocalBackup(zip, fileName, keep = 10) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true })
    fs.writeFileSync(backupPath(fileName), zip)

    const limit = Math.min(KEEP_MAX, Math.max(1, Number(keep) || 10))
    // salinan "pre-restore" nahi shamil hon dirotasi taake nahi missing pehle sempat used
    const rotatable = listLocalBackups().filter((b) => !b.name.startsWith('pre-restore_'))
    for (const old of rotatable.slice(limit)) {
        try { fs.unlinkSync(backupPath(old.name)) } catch {}
    }
    return backupPath(fileName)
}

export function deleteLocalBackup(name) {
    const b = resolveBackup(name)
    if (!b) return false
    fs.unlinkSync(backupPath(b.name))
    return true
}

// ───────── Size database ─────────
export function dbSizes() {
    return dbDiskSizes()
}

export const fmtSize = (bytes) => {
    const b = Number(bytes) || 0
    if (b < 1024) return `${b} B`
    if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`
    return `${(b / 1048576).toFixed(2)} MB`
}

// ───────── restore ─────────
/**
 * Return karein database se zip backup. Safe: zip divalidasi pehle pehle kya pun changed,
 * aur salinan "pre-restore" se Condition abhi created automatic.
 * Data mein Memory (global.kdb) change kiya ja sakta hai seedha, phir likha gaya ke disk.
 */
export async function restoreFromZip(buf) {
    const AdmZip = (m => m.default ?? m)(await import('adm-zip'))
    const zip = new AdmZip(buf)
    const entries = zip.getEntries().filter((e) => !e.isDirectory)

    // 1. validasi & read karein tamam file JSON database
    const restored = {}
    for (const [name, { file }] of Object.entries(DB_FILES)) {
        const entry = entries.find((e) => e.entryName.replace(/\\/g, '/') === `database/kernel/${file}`)
        if (!entry) continue
        let json
        try { json = JSON.parse(entry.getData().toString('utf8') || '{}') } catch (e) {
            throw new Error(`${file} andar backup damaged (${e.message}). Maujood nahi hai jo changed.`)
        }
        if (!json || typeof json !== 'object' || Array.isArray(json)) throw new Error(`${file} andar backup valid nahi hai. Maujood nahi hai jo changed.`)
        delete json._meta
        restored[name] = json
    }
    if (!Object.keys(restored).length) throw new Error('Is File nahi backup database (maujood nahi hai bot.json / rpg.json / store.json / tools.json).')
    if (!global.kdb) throw new Error('Database abhi ready nahi hai')

    // 2. save karein Condition abhi pehle, jaga-jaga
    const safety = buildDbZip('pre-restore')
    if (safety) saveLocalBackup(safety.zip, safety.fileName, KEEP_MAX)

    // 3. change karein data mein Memory ke liye file jo maujood hai mein backup, sisanya dibiarkan
    const db = global.kdb
    // Settings backup jo ho raha valid hai Fixed used (mat shamil hon tertimpa fill karein backup purana)
    const keepCfg = db.fitur?.backupCfg
    const keepLast = db.fitur?.backupLast
    for (const key of Object.keys(db)) if (restored[fileOf(key)]) delete db[key]
    let keys = 0
    for (const [name, json] of Object.entries(restored)) {
        for (const [k, v] of Object.entries(json)) { db[k] = v; keys++ }
        // lengkapi structure jo shayad abhi maujood nahi hai mein backup purana
        for (const [k, v] of Object.entries(DEFAULTS[name] || {})) if (db[k] === undefined) db[k] = JSON.parse(JSON.stringify(v))
    }

    // 4. media (Photo intro Group, wagera.) returned bhi; path dijaga taake nahi exit se database/media
    let media = 0
    const mediaRoot = path.resolve(DB_DIR, 'media')
    for (const e of entries) {
        const rel = e.entryName.replace(/\\/g, '/')
        if (!rel.startsWith('database/kernel/media/')) continue
        const dest = path.resolve(DB_DIR, rel.slice('database/kernel/'.length))
        if (!dest.startsWith(mediaRoot + path.sep)) continue
        try {
            fs.mkdirSync(path.dirname(dest), { recursive: true })
            fs.writeFileSync(dest, e.getData())
            media++
        } catch {}
    }

    if (keepCfg || keepLast) {
        const fitur = (db.fitur && typeof db.fitur === 'object') ? db.fitur : (db.fitur = {})
        if (keepCfg) fitur.backupCfg = keepCfg
        if (keepLast) fitur.backupLast = keepLast
    }

    saveDB(db)
    flushAllSync()
    return { files: Object.keys(restored).map((n) => DB_FILES[n].file), keys, media, safetyName: safety?.fileName || null }
}

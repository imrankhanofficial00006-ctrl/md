// cr: Abdul MD
// Save karein token Private har user (GitHub, Vercel, DigitalOcean, panel).

import fs from 'node:fs'
import path from 'node:path'
import { AsyncLocalStorage } from 'node:async_hooks'

export const credCtx = new AsyncLocalStorage()

// service -> field main (agar empty dianggap abhi set nahi hua) + tamam field jo ijazat save hota hai
export const SERVICES = {
    github: { main: 'token', fields: ['token'], label: 'GitHub' },
    vercel: { main: 'token', fields: ['token', 'teamId'], label: 'Vercel' },
    digitalocean: { main: 'token', fields: ['token'], label: 'DigitalOcean' },
    panel: { main: 'plta', fields: ['domain', 'plta', 'pltc', 'node'], label: 'Panel Pterodactyl' }
}

const numOf = (jid) => String(jid || '').split('@')[0].split(':')[0].replace(/\D/g, '')

// ───────── storage: database/tokens.json ─────────
// Ek blok per user (key = Number), isinya token har layanan:
//   { "_meta": {...}, "users": { "628111": { "github": { "token": "...", "updatedAt": 1 }, "vercel": {...} }, "628222": {...} } }
// Save hota hai permanen: user sirf set bohot, zaroorat nahi hai set repeat ke baad bot restart.
const FILE = path.join(process.cwd(), 'database', 'tokens.json')
let cache = null
let timer = null

const flush = () => {
    timer = null
    try {
        fs.mkdirSync(path.dirname(FILE), { recursive: true })
        const tmp = FILE + '.tmp'
        fs.writeFileSync(tmp, JSON.stringify({ _meta: { desc: 'Token Private har user (GitHub, Vercel, DigitalOcean, panel). SECRET, mat shared.', updatedAt: new Date().toISOString() }, users: cache }, null, 2), { mode: 0o600 })
        fs.renameSync(tmp, FILE)
    } catch (e) { console.error('[ USERCREDS ] Failed save karein:', e?.message || e) }
}
const save = () => { if (!timer) timer = setTimeout(flush, 300) }
process.on('exit', () => { if (timer) { clearTimeout(timer); flush() } })

const users = () => {
    if (cache) return cache
    cache = {}
    try {
        const j = JSON.parse(fs.readFileSync(FILE, 'utf8'))
        if (j?.users && typeof j.users === 'object') cache = j.users
    } catch {}
    // pindahan se Version purana (save hota hai mein tools.json -> global.kdb.userCreds), bohot sirf
    try {
        const old = global.kdb?.userCreds
        if (old && typeof old === 'object' && Object.keys(old).length) {
            for (const [n, v] of Object.entries(old)) cache[n] = { ...v, ...(cache[n] || {}) }
            delete global.kdb.userCreds
            save()
        }
    } catch {}
    return cache
}

/** Data ka ek user ke liye ek service (ya null). */
export function getOwn(sender, service) {
    const n = numOf(sender)
    const rec = n ? users()[n]?.[service] : null
    const meta = SERVICES[service]
    return rec && meta && rec[meta.main] ? { ...rec } : null
}

/** Tamam service jo ho chuka save hota hai ek user: { github: {...}, ... } */
export function allOwn(sender) {
    const out = {}
    for (const svc of Object.keys(SERVICES)) { const v = getOwn(sender, svc); if (v) out[svc] = v }
    return out
}

/** Save karein / change karein token. Returning 'naya' (abhi nahi kabhi maujood hai) ya 'change kiya ja sakta hai' (menimpa purana wala), false agar Failed. */
export function setOwn(sender, service, values) {
    const n = numOf(sender)
    const meta = SERVICES[service]
    if (!n || !meta) return false
    const all = users()
    const cur = (all[n] ||= {})
    const had = !!cur[service]?.[meta.main]
    const next = { ...(cur[service] || {}) }
    for (const f of meta.fields) if (values[f] !== undefined) next[f] = String(values[f]).trim()
    next.updatedAt = Date.now()
    cur[service] = next
    save()
    return had ? 'change kiya ja sakta hai' : 'naya'
}

/** Reset: delete karein ek field, ek service, ya (service empty) tamam ka user. */
export function delOwn(sender, service, field) {
    const n = numOf(sender)
    const all = users()
    const rec = n ? all[n] : null
    if (!rec) return false
    if (!service) delete all[n]
    else {
        if (!rec[service]) return false
        if (field) delete rec[service][field]
        else delete rec[service]
        if (!Object.keys(rec).length) delete all[n]
    }
    save()
    return true
}

const fromConfig = (service) => {
    if (service === 'github') return { token: global.tokengh || '' }
    if (service === 'vercel') return { token: global.vercel?.token || '', teamId: global.vercel?.teamId || '' }
    if (service === 'digitalocean') return { token: global.kdigitalocean?.token || '' }
    if (service === 'panel') return { domain: global.kpanel?.domain || '', plta: global.kpanel?.plta || '', pltc: global.kpanel?.pltc || '' }
    return {}
}

/**
 * Kredensial jo valid hai ke liye Command jo chal raha hai.
 * Result: { ...field, source: 'user' | 'config' | 'none' }
 * user -> token ka Sender
 * config -> default config.js (sirf owner, ya pemanggilan internal baghair konteks user)
 * none -> abhi maujood nahi hai
 */
export function resolve(service) {
    const ctx = credCtx.getStore()
    if (!ctx?.sender) {
        const c = fromConfig(service)
        return { ...c, source: c[SERVICES[service].main] ? 'config' : 'none' }
    }
    const own = getOwn(ctx.sender, service)
    if (own) return { ...own, source: 'user' }
    if (ctx.isOwner) {
        const c = fromConfig(service)
        return { ...c, source: c[SERVICES[service].main] ? 'config' : 'none' }
    }
    return { source: 'none' }
}

export const mask = (v) => {
    const s = String(v || '')
    if (!s) return '(kosong)'
    return s.length <= 12 ? s.slice(0, 2) + '••••' : `${s.slice(0, 6)}••••${s.slice(-4)}`
}

/**
 * Pengaman ke liye command set*: token mat diketik Group mein, aur Message jo contains token deleted.
 * Returning true agar ijazat continue karein.
 */
export async function secretGuard(sock, m, reply, prefix = '.') {
    if (m.isGroup) {
        await reply(`⚠️ Send mat karein token Group mein. Open karein *chat Private* ke sath bot phir repeat karein perintahnya.`)
        return false
    }
    return true
}

export async function wipeMessage(sock, m) {
    try { await sock.sendMessage(m.chat, { delete: m.key }) } catch {}
}

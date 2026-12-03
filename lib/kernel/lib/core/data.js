// cr: Abdul MD
// Data Access: premium, warn, mute, ban, owner Extra, aur Stats.

import fs from 'fs'
import path from 'path'
import axios from 'axios'
import { resolve as resolveCred } from './usercreds.js'

// ───────── se file Fraction doosra ─────────
import { isOwnerNumber, jidNumber, resolvePhone, saveDB, sleep } from './system.js'

// ═══════════════════════════════════════════════════════════════
// ───────── Access: premium, warn, mute, aur owner Extra ─────────
// (dulunya lib/access.js)
//
// Tamam save hota hai mein global.kdb (database/bot.json, rpg.json, store.json, tools.json):
// db.premium { [key]: { ids, label, until, added } } until = ms, null = permanen
// db.owners ['628xxx', ...] owner Extra (bahar config.js)
//   db.groups[jid].warn { limit, users: { [key]: { ids, label, count, reasons, last } } }
//   db.groups[jid].muted { [key]: { ids, jid, at } }
//
// WhatsApp use karta hai dua Type ID ke liye ek log (Number @s.whatsapp.net aur @lid), toh
// har log save hota hai ke taur par list `ids` aur dicocokkan ke zariye irisan, nahi ek ID.
// ═══════════════════════════════════════════════════════════════

export const userOf = jidNumber
export const digits = (s) => String(s || '').replace(/\D/g, '')
export const memberIds = (p) => [p?.id, p?.lid, p?.phoneNumber, p?.jid].filter(Boolean).map(userOf)

// tandai database changed phir save karein
const touchDB = () => saveDB(global.kdb)
const hasKeys = (o) => !!o && Object.keys(o).length > 0

function findKey(tbl, ids) {
    if (!tbl) return null
    for (const [k, v] of Object.entries(tbl)) if (v?.ids?.some(i => ids.includes(i))) return k
    return null
}

// ───────── Identity ─────────

/** Tamam ID (Number + LID) jo known ke liye ek ya kuch jid. */
export async function resolveIds(sock, jids, meta = null) {
    const ids = new Set()
    for (const raw of new Set([].concat(jids).filter(Boolean))) {
        const jid = String(raw).replace(/:\d+@/, '@')
        const u = userOf(jid)
        if (!u) continue
        ids.add(u)

        const p = meta?.participants?.find(x => memberIds(x).includes(u))
        if (p) { memberIds(p).forEach(i => ids.add(i)); continue }

        try {
            const map = sock?.signalRepository?.lidMapping
            if (jid.endsWith('@lid')) {
                const pn = await map?.getPNForLID?.(jid)
                if (pn) ids.add(userOf(pn))
            } else if (jid.endsWith('@s.whatsapp.net')) {
                const lid = await map?.getLIDForPN?.(jid)
                if (lid) ids.add(userOf(lid))
            }
        } catch {}
    }
    return [...ids]
}

/** Phone Number (Number sirf) se jid, ya null agar nahi kar sakte known. */
export async function phoneOf(sock, jid, meta = null) {
    if (!jid) return null
    const clean = String(jid).replace(/:\d+@/, '@')
    if (!clean.includes('@') || clean.endsWith('@s.whatsapp.net')) return digits(userOf(clean)) || null

    const u = userOf(clean)
    const p = meta?.participants?.find(x => memberIds(x).includes(u))
    if (p?.phoneNumber) return digits(userOf(p.phoneNumber)) || null
    if (p?.id && String(p.id).endsWith('@s.whatsapp.net')) return userOf(p.id)
    try {
        const pn = await sock?.signalRepository?.lidMapping?.getPNForLID?.(clean)
        if (pn) return digits(userOf(pn)) || null
    } catch {}
    return null
}

/** Target se mention, reply, ya Number jo diketik. */
export function pickTargetJid(m, text = '') {
    const mention = m.mentionedJid?.[0]
    if (mention) return mention
    if (m.quoted?.sender) return m.quoted.sender
    const num = String(text).match(/\d{8,15}/)?.[0]
    return num ? `${num.replace(/^0/, '62')}@s.whatsapp.net` : null
}

// ───────── Duration ─────────
const DAY = 864e5
const DURATION_UNITS = { m: 6e4, menit: 6e4, h: 36e5, jam: 36e5, d: DAY, hari: DAY, w: 7 * DAY, minggu: 7 * DAY, mo: 30 * DAY, bulan: 30 * DAY, y: 365 * DAY, tahun: 365 * DAY }
const FOREVER_WORDS = ['perm', 'permanent', 'permanen', 'selamanya', 'forever', 'lifetime']

/** '30d' -> { ms: 2592000000 }, 'perm' -> { ms: null }, is ke ilawa wo null. */
export function parseDuration(input) {
    const s = String(input || '').toLowerCase().trim()
    if (FOREVER_WORDS.includes(s)) return { ms: null }
    const m = s.match(/^(\d{1,4})(h|jam|m|menit|d|hari|w|minggu|mo|bulan|y|tahun)$/)
    if (!m || !Number(m[1])) return null
    return { ms: Number(m[1]) * DURATION_UNITS[m[2]] }
}

export function formatRemaining(until) {
    if (until === null || until === undefined) return 'permanen'
    const left = until - Date.now()
    if (left <= 0) return 'habis'
    const d = Math.floor(left / DAY)
    const h = Math.floor((left % DAY) / 36e5)
    const mnt = Math.floor((left % 36e5) / 6e4)
    if (d) return `${d} Day ${h} jam`
    if (h) return `${h} jam ${mnt} minute`
    return `${Math.max(1, mnt)} minute`
}

// format Date
export const formatDate = (ms) => new Date(ms).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' })

// ───────── premium ─────────

/** Search karein premium Active ke liye galat ek ids. Entri Expired cleaned yahan. */
export function findPremium(ids) {
    const tbl = global.kdb?.premium
    if (!hasKeys(tbl)) return null

    const now = Date.now()
    let found = null
    let dirty = false
    for (const [k, v] of Object.entries(tbl)) {
        if (v.until !== null && v.until <= now) { delete tbl[k]; dirty = true; continue }
        if (!found && v.ids?.some(i => ids.includes(i))) found = [k, v]
    }
    if (dirty) touchDB()
    return found
}

// check karein user premium
export async function isPremiumUser(sock, m, sender, meta = null) {
    if (!hasKeys(global.kdb?.premium)) return false // path fast: abhi maujood nahi hai premium bilkul
    const ids = await resolveIds(sock, [sender, m.key?.participantAlt, m.key?.participantPn], meta)
    return !!findPremium(ids)
}

/** ms = null -> permanen. Agar ho chuka premium, Period Active diperpanjang. */
export function addPremium(ids, label, ms, jid = null) {
    const tbl = global.kdb.premium || (global.kdb.premium = {})
    const key = findKey(tbl, ids) || ids[0]
    const cur = tbl[key]
    const now = Date.now()

    let until
    if (ms === null) until = null
    else if (cur && cur.until === null) until = null // ho chuka permanen, nahi dipersingkat
    else until = Math.max(now, cur?.until || 0) + ms

    tbl[key] = { ids: [...new Set([...(cur?.ids || []), ...ids])], label: label || cur?.label || ids[0], jid: jid || cur?.jid, until, added: cur?.added || now, notified: {} } // notified direset har diperpanjang
    touchDB()
    return { entry: tbl[key], extended: !!cur }
}

// delete karein premium
export function delPremium(ids) {
    const tbl = global.kdb?.premium
    const key = findKey(tbl, ids)
    if (!key) return false
    delete tbl[key]
    touchDB()
    return true
}

// list premium
export function listPremium() {
    findPremium([]) // clean karein jo Expired
    return Object.values(global.kdb?.premium || {}).sort((a, b) => (a.until ?? Infinity) - (b.until ?? Infinity))
}

// ───────── owner Extra ─────────
export const dbOwners = () => (Array.isArray(global.kdb?.owners) ? global.kdb.owners : [])

// add karein owner ke zariye chat
export function addDbOwner(number) {
    const n = digits(number)
    if (!n || dbOwners().includes(n)) return false
    global.kdb.owners = [...dbOwners(), n] // assign ke proxy -> automatic Saved
    return true
}

// delete karein owner ke zariye chat
export function delDbOwner(number) {
    const n = digits(number)
    if (!dbOwners().includes(n)) return false
    global.kdb.owners = dbOwners().filter(x => x !== n)
    return true
}

// ───────── Group: data per Group ─────────
function groupData(jid, create = false) {
    const groups = global.kdb.groups || (global.kdb.groups = {})
    return groups[jid] || (create ? (groups[jid] = {}) : null)
}

// ───────── warn ─────────
export const DEFAULT_WARN_LIMIT = 3

// Limit warn pehle kick
export function warnLimit(jid) {
    return Number(groupData(jid)?.warn?.limit) || DEFAULT_WARN_LIMIT
}

// set karein Limit warn
export function setWarnLimit(jid, n) {
    const g = groupData(jid, true)
    g.warn = { users: {}, ...(g.warn || {}), limit: n }
    touchDB()
}

/** Add karein 1 warn. Returning { count, limit }. */
export function addWarn(jid, ids, reason = '', memberJid = '') {
    const g = groupData(jid, true)
    g.warn ||= { users: {} }
    g.warn.users ||= {}
    const users = g.warn.users
    const key = findKey(users, ids) || ids[0]
    const cur = users[key] || { ids: [], count: 0, reasons: [] }

    users[key] = {
        ids: [...new Set([...cur.ids, ...ids])],
        jid: memberJid || cur.jid,
        label: userOf(memberJid) || cur.label || ids[0],
        count: cur.count + 1,
        reasons: [...cur.reasons, String(reason).slice(0, 80)].slice(-10),
        last: Date.now()
    }
    touchDB()
    return { count: users[key].count, limit: warnLimit(jid) }
}

// dekhein warn
export function getWarn(jid, ids) {
    const users = groupData(jid)?.warn?.users
    const key = findKey(users, ids)
    return key ? users[key] : null
}

/** Kam karein warn. Returning Amount naya, ya null agar orangnya ke paas nahi hai warn. */
export function removeWarn(jid, ids) {
    const users = groupData(jid)?.warn?.users
    const key = findKey(users, ids)
    if (!key) return null
    users[key].count -= 1
    users[key].reasons = users[key].reasons.slice(0, -1)
    const left = users[key].count
    if (left <= 0) delete users[key]
    touchDB()
    return Math.max(0, left)
}

// reset warn
export function resetWarn(jid, ids) {
    const users = groupData(jid)?.warn?.users
    if (!users) return false
    if (!ids) {
        const had = hasKeys(users)
        groupData(jid).warn.users = {}
        touchDB()
        return had
    }
    const key = findKey(users, ids)
    if (!key) return false
    delete users[key]
    touchDB()
    return true
}

// list warn
export const listWarn = (jid) => Object.values(groupData(jid)?.warn?.users || {}).sort((a, b) => b.count - a.count)

// ───────── mute ─────────
/** ms = null -> mute unlimited Time. */
export function addMute(jid, ids, memberJid, ms = null) {
    const g = groupData(jid, true)
    g.muted ||= {}
    const key = findKey(g.muted, ids) || ids[0]
    const now = Date.now()
    g.muted[key] = { ids: [...new Set([...(g.muted[key]?.ids || []), ...ids])], jid: memberJid, at: now, until: ms === null ? null : now + ms }
    touchDB()
}

/** Buang mute jo Period berlakunya habis (dipanggil ke zariye hasMutes/isMutedIds/listMute). */
function pruneMutes(g) {
    const muted = g?.muted
    if (!muted) return
    const now = Date.now()
    let dirty = false
    for (const [k, v] of Object.entries(muted)) if (v.until && v.until <= now) { delete muted[k]; dirty = true }
    if (dirty) touchDB()
}

// delete karein mute
export function delMute(jid, ids) {
    const muted = groupData(jid)?.muted
    const key = findKey(muted, ids)
    if (!key) return false
    delete muted[key]
    touchDB()
    return true
}

// sab delete karein mute
export function clearMute(jid) {
    const g = groupData(jid)
    if (!hasKeys(g?.muted)) return 0
    const n = Object.keys(g.muted).length
    g.muted = {}
    touchDB()
    return n
}

// list mute
export const listMute = (jid) => { const g = groupData(jid); pruneMutes(g); return Object.values(g?.muted || {}) }
// check karein kya user ho raha mein-mute
export const isMutedIds = (muted, ids) => hasKeys(muted) && !!findKey(muted, ids)
// check karein kya maujood hai mute Active
export const hasMutes = (g) => { pruneMutes(g); return hasKeys(g?.muted) }

// ───────── banchat ─────────
export const isChatBanned = (jid) => !!global.kdb?.groups?.[jid]?.banned

// ban / unban chat
export function setChatBanned(jid, on, name = '') {
    const g = groupData(jid, true)
    if (on) {
        g.banned = true
        if (name) g.bannedName = name
    } else {
        delete g.banned
        delete g.bannedName
    }
    touchDB()
}

// ───────── grupbot (whitelist Group) ─────────
// Active agar global.grupbot = true (config.js). Group jo enter karein list (global.kdb.groups[jid].allowed)
// use ho sakta hai TAMAM member agarche bot mode self; Group bahar list nahi dilayani is ke ilawa owner.
export const isGroupbotOn = () => global.grupbot === true
export const isGroupAllowed = (jid) => !!global.kdb?.groups?.[jid]?.allowed

export function setGroupAllowed(jid, on, name = '', by = '') {
    const g = groupData(jid, true)
    if (on) {
        g.allowed = true
        g.allowedAt = Date.now()
        if (name) g.allowedName = name
        if (by) g.allowedBy = by
    } else {
        delete g.allowed
        delete g.allowedAt
        delete g.allowedName
        delete g.allowedBy
    }
    touchDB()
}

export const listAllowedGroups = () =>
    Object.entries(global.kdb?.groups || {}).filter(([, g]) => g?.allowed).map(([jid, g]) => ({ jid, name: g.allowedName || '', at: g.allowedAt || 0 }))

// list chat mein-ban
export const listBannedChats = () =>
    Object.entries(global.kdb?.groups || {}).filter(([, g]) => g?.banned).map(([jid, g]) => ({ jid, name: g.bannedName || '' }))

// ───────── ban user ─────────
// global.kdb.banUsers: { <id>: { ids, label, jid, reason, at } } (pattern sama ke sath premium; ids = Number + LID)
export async function isUserBanned(sock, m, sender, meta = null) {
    if (!hasKeys(global.kdb?.banUsers)) return false // path fast: abhi maujood nahi hai user jo mein-ban
    const ids = await resolveIds(sock, [sender, m.key?.participantAlt, m.key?.participantPn], meta)
    return !!findKey(global.kdb.banUsers, ids)
}

// ban user
export function addBannedUser(ids, label, reason = '', jid = null) {
    const tbl = global.kdb.banUsers || (global.kdb.banUsers = {})
    const key = findKey(tbl, ids) || ids[0]
    const cur = tbl[key]
    tbl[key] = {
        ids: [...new Set([...(cur?.ids || []), ...ids])],
        label: label || cur?.label || ids[0],
        jid: jid || cur?.jid,
        reason: reason || cur?.reason || '',
        at: cur?.at || Date.now()
    }
    touchDB()
    return { entry: tbl[key], already: !!cur }
}

// unban user
export function delBannedUser(ids) {
    const tbl = global.kdb?.banUsers
    const key = findKey(tbl, ids)
    if (!key) return false
    delete tbl[key]
    touchDB()
    return true
}

// list user mein-ban
export const listBannedUsers = () =>
    Object.entries(global.kdb?.banUsers || {}).map(([key, v]) => ({ key, ...v })).sort((a, b) => (a.at || 0) - (b.at || 0))

// ───────── Reminder premium taqreeban habis (H-3 aur H-1) ─────────
const REMIND_STAGES = [{ key: 'd1', before: 1 * DAY }, { key: 'd3', before: 3 * DAY }] // checked se jo sab se paas
let premiumTimer = null

async function remindPremiumOnce(getSock) {
    const sock = getSock()
    const tbl = global.kdb?.premium
    if (!sock?.user || !hasKeys(tbl)) return

    const now = Date.now()
    for (const e of Object.values(tbl)) {
        if (e.until === null || e.until <= now) continue
        const left = e.until - now
        const stage = REMIND_STAGES.find(s => left <= s.before)
        const flags = e.notified || {}
        if (!stage || flags[stage.key]) continue

        const to = e.jid || `${e.label}@s.whatsapp.net`
        const text = `⏰ *Premium taqreeban habis*\nRemaining Period Active: *${formatRemaining(e.until)}*\nBerakhir: ${formatDate(e.until)}\n\nOwner se rabta karein ke liye memperpanjang.`
        const sent = await sock.sendMessage(to, { text }).then(() => true).catch(() => false)
        if (sent) {
            // Stage jo zyada door shamil hon ditandai taake nahi sent dobel
            e.notified = { ...flags, ...Object.fromEntries(REMIND_STAGES.filter(s => s.before >= stage.before).map(s => [s.key, true])) }
            touchDB()
            await sleep(3000) // pause deliver Message, hindari kena limit
        }
    }
}

/** Run karein Reminder har jam. Safe dipanggil repeating (har reconnect) - timer sirf ek. */
export function startPremiumReminder(getSock) {
    if (premiumTimer) return
    setTimeout(() => remindPremiumOnce(getSock).catch(() => {}), 30_000)
    premiumTimer = setInterval(() => remindPremiumOnce(getSock).catch(() => {}), 36e5)
    premiumTimer.unref?.()
}


// ───────── github (used plugins/github/*) ─────────
// Token: ka user jo running Command (.settoken), owner ijazat use karein default global.tokengh (config.js).
// User normal baghair token Fixed sakta read karein data Public (baghair Authorization), lekin nahi kar sakte use karta hai token owner.
export const ghToken = () => resolveCred('github').token || ''
export const ghHeaders = (json = false) => {
    const h = { 'user-agent': 'Mozilla/5.0', Accept: 'application/vnd.github+json' }
    const t = ghToken()
    if (t) h.Authorization = `token ${t}`
    if (json) h['Content-Type'] = 'application/json'
    return h
}

export const ghGet = (url, opts = {}) => axios.get(url, { headers: ghHeaders(), timeout: 15000, ...opts })

export const ghErrMsg = (e) => e?.response?.data?.message || e?.message || 'Error aa gaya hai'

export const ghNoToken = (prefix) =>
    `❌ *Token GitHub Aapne abhi nahi diset!*\n\nOpen karein chat Private bot phir type karein:\n*${prefix}settoken ghp_xxxx*\n\nKe liye token mein github.com/settings/tokens (centang scope repo).`

// send karein Message ke sath Button; agar Failed (mis. platform nahi supporting) fall ke Text normal
export async function ghSendButtons(sock, m, { text, footer, image, buttons }) {
    try {
        await sock.sendButtons(m.chat, { text, footer, image: image ? { url: image } : undefined, buttons }, { quoted: m })
    } catch {
        if (image) await sock.sendMessage(m.chat, { image: { url: image }, caption: text }, { quoted: m })
        else await sock.sendMessage(m.chat, { text }, { quoted: m })
    }
}


// ───────── Stats command (.topcmd) ─────────
// global.kdb.stats: { since, total, cmd: {Name: n}, users: {id: {n, name}}, days: {'YYYY-MM-DD': n} }
const wibDay = (t = Date.now()) => new Date(t + 7 * 36e5).toISOString().slice(0, 10)

// catat Stats pemakaian command
export function recordCommand(command, sender, name = '') {
    if (!command) return
    const s = global.kdb.stats || (global.kdb.stats = { since: Date.now(), total: 0, cmd: {}, users: {}, days: {} })
    s.cmd ||= {}; s.users ||= {}; s.days ||= {}
    s.total = (s.total || 0) + 1
    s.cmd[command] = (s.cmd[command] || 0) + 1

    const key = userOf(sender)
    if (key) {
        const u = (s.users[key] ||= { n: 0, name: '' })
        u.n++
        if (name && name !== 'Unknown') u.name = name
    }

    const today = wibDay()
    s.days[today] = (s.days[today] || 0) + 1
    const days = Object.keys(s.days)
    if (days.length > 30) for (const d of days.sort().slice(0, days.length - 30)) delete s.days[d]
    touchDB()
}

// lein Stats command
export function getStats() {
    const s = global.kdb?.stats || { since: Date.now(), total: 0, cmd: {}, users: {}, days: {} }
    const top = (obj, pick) => Object.entries(obj || {}).map(pick).sort((a, b) => b[1] - a[1])
    return {
        since: s.since,
        total: s.total || 0,
        today: s.days?.[wibDay()] || 0,
        commands: top(s.cmd, ([k, v]) => [k, v]),
        users: top(s.users, ([k, v]) => [v.name || `+${k}`, v.n])
    }
}

// reset Stats command
export function resetStats() {
    global.kdb.stats = { since: Date.now(), total: 0, cmd: {}, users: {}, days: {} }
}

// ───────── Reminder (.ingatkan) ─────────
// global.kdb.reminders: [{ id, chat, sender, text, due, at }]
const REMINDER_TICK = 15_000
let reminderTimer = null

// list Reminder
export const listReminders = () => (Array.isArray(global.kdb?.reminders) ? global.kdb.reminders : [])

// add karein Reminder
export function addReminder({ chat, sender, text, due }) {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5)
    global.kdb.reminders = [...listReminders(), { id, chat, sender, text, due, at: Date.now() }] // assign ke proxy -> Saved
    return id
}

// delete karein Reminder
export function delReminders(pred) {
    const all = listReminders()
    const keep = all.filter(r => !pred(r))
    if (keep.length !== all.length) global.kdb.reminders = keep
    return all.length - keep.length
}

async function remindOnce(getSock) {
    const sock = getSock?.()
    if (!sock) return
    const now = Date.now()
    for (const r of listReminders().filter(x => x.due <= now)) {
        try {
            const inGroup = String(r.chat).endsWith('@g.us')
            const late = now - r.due > 120_000
            await sock.sendMessage(r.chat, {
                text: `⏰ *REMINDER*\n\n${inGroup ? `@${userOf(r.sender)} ` : ''}${r.text}${late ? '\n\n_(Late, bot sempat offline)_' : ''}`,
                mentions: inGroup ? [r.sender] : []
            })
            delReminders(x => x.id === r.id)
        } catch {
            r.tries = (r.tries || 0) + 1 // Connection putus: dobara try karein mein putaran agla / Next
            if (r.tries >= 20) delReminders(x => x.id === r.id)
        }
    }
}

// run karein pengecek Reminder berkala
export function startReminders(getSock) {
    if (reminderTimer) return
    reminderTimer = setInterval(() => remindOnce(getSock).catch(() => {}), REMINDER_TICK)
    reminderTimer.unref?.()
}

// ───────── notif eat Group (.makan) ─────────
// Data PER GROUP mein global.kdb.groups[jid].notifmakan = { on, times:{sarapan,afternoon,night}, sent:{sarapan:'YYYY-MM-DD'} } (database/bot.json), ON kiya gaya ke zariye .enable notifmakan ya .makan on. Jam empty = MEAL_DEFAULT.
// Time use karta hai WIB. Agar bot sempat offline, notif abhi bhi sent dauran telat <= MEAL_GRACE minute.
export const MEAL_DEFAULT = { sarapan: '07:00', siang: '12:00', malam: '19:00' }
export const MEAL_LABEL = { sarapan: 'Sarapan', siang: 'Eat Afternoon', malam: 'Eat Night' }
const MEAL_TICK = 30_000
const MEAL_GRACE = 30
let mealTimer = null

const MEAL_MSG = {
    sarapan: [
        'Selamat pagi! Hari baru, tenaga baru. Yuk sarapan dulu biar semangat dan fokus sampai siang. Sarapan enak, hari pun jadi lebih asik! 🌞',
        'Morning, para pejuang! Fill karein Stomach pehle pehle start karein Activity ya. Body jo Pait bhar gaya banayein thought zyada jernih aur mood zyada accha. Mubarak sarapan! 🍳',
        'Rise and shine! Jangan lewatin sarapan ya, itu bahan bakar terbaik buat mulai hari. Makan yang enak, lalu taklukkan hari ini! 💪'
    ],
    siang: [
        'Waktunya makan siang! Istirahat sebentar dari semua kesibukan, isi tenaga dulu biar sore tetap semangat. Selamat makan, jangan lupa minum juga ya! 🍛',
        'Afternoon-afternoon gini sab se Tasty eat pehle. Tinggalkan kerjaan sebentar, enjoy karein makananmu, baad mein continue karein dobara ke sath Power full. Mubarak eat! 😋',
        'Perut udah kasih sinyal nih! Yuk makan siang biar energi terisi lagi dan nggak lemas. Kamu sudah bekerja keras, makan enak itu hakmu! 🍽️'
    ],
    malam: [
        'Selamat malam! Hari ini sudah kamu lewati dengan hebat. Sekarang waktunya makan malam, nikmati makananmu dan isi tenaga buat istirahat nanti. Selamat makan! 🌙',
        'Waktunya eat night! Collect, eat Tasty, aur lepaskan penat seharian. Mat sleep ke sath Stomach empty ya, taake istirahatmu nyenyak. 🍲',
        'Malam datang, saatnya makan! Kamu sudah berjuang hari ini, jadi nikmati makan malammu dengan santai. Habis ini boleh rebahan dengan tenang. 😌'
    ]
}

// jam & Date WIB abhi
const wibNow = () => {
    const d = new Date(Date.now() + 7 * 36e5)
    return { day: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() }
}
const hmToMin = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || '')); return m ? +m[1] * 60 + +m[2] : null }

// Text notif eat (used scheduler aur .makan tes)
export function mealText(kind) {
    const pool = MEAL_MSG[kind] || MEAL_MSG.siang
    const pick = pool[Math.floor(Math.random() * pool.length)]
    return `🍽️ *WAKTUNYA ${(MEAL_LABEL[kind] || 'EAT').toUpperCase()}*\n\n${pick}`
}

async function mealOnce(getSock) {
    const sock = getSock?.()
    if (!sock || !global.kdb?.groups) return
    const { day, min } = wibNow()
    for (const [jid, g] of Object.entries(global.kdb.groups)) {
        const cfg = g?.notifmakan
        if (!cfg?.on || !String(jid).endsWith('@g.us')) continue
        for (const [kind, hm] of Object.entries(cfg.times || MEAL_DEFAULT)) {
            const target = hmToMin(hm)
            if (target === null || cfg.sent?.[kind] === day) continue
            const late = min - target
            if (late < 0 || late > MEAL_GRACE) continue
            const ok = await sock.sendMessage(jid, { text: mealText(kind) }).then(() => true).catch(() => false)
            if (ok) {
                cfg.sent = { ...(cfg.sent || {}), [kind]: day }
                touchDB()
                await sleep(2000)
            }
        }
    }
}

// run karein pengecek notif eat berkala (Safe dipanggil repeating)
export function startMealReminder(getSock) {
    if (mealTimer) return
    mealTimer = setInterval(() => mealOnce(getSock).catch(() => {}), MEAL_TICK)
    mealTimer.unref?.()
}

// ───────── anti-call ─────────
// global.anticall: 'off' | 'reject karein' (reject karein Phone) | 'block' (reject karein + block karein penelepon). Owner dikecualikan.
const callWarned = new Map()

// tangani panggilan enter karein (reject karein/peringatkan)
export async function onCall(sock, calls) {
    const mode = String(global.anticall || 'off').toLowerCase()
    if (mode !== 'tolak' && mode !== 'block') return

    for (const call of calls || []) {
        if (call.status !== 'offer') continue
        try {
            const caller = call.from || call.chatId
            const number = (await resolvePhone(sock, caller)) || jidNumber(caller)
            if (await isOwnerNumber(sock, number) || await isOwnerNumber(sock, jidNumber(caller))) continue

            await sock.rejectCall(call.id, call.from)

            const last = callWarned.get(caller) || 0
            if (Date.now() - last > 60_000) {
                callWarned.set(caller, Date.now())
                await sock.sendMessage(caller, {
                    text: mode === 'block'
                        ? '📵 Bot nahi received Phone. Aap blocked kyunki menelepon bot.'
                        : '📵 Bot nahi received Phone. Meherbani kar ke send karein Message Text sirf ya.'
                }).catch(() => {})
            }
            if (mode === 'block') await sock.updateBlockStatus(caller, 'block')
        } catch (e) {
            console.error('[ANTICALL]', e?.message || e)
        }
    }
}


// ───────── auto block PM ─────────
// global.autoblockpm = true: kaun pun (is ke ilawa owner & Number mein global.autoblockwhitelist) jo chat Private ke bot seedha blocked.
// Sirf valid hai Bot mein main WhatsApp, nahi Group, nahi Session jadibot.
const pmBlocked = new Set()

// return true agar Sender blocked (handler zaroori stop processing Message)
export async function autoBlockPM(sock, m, { isOwner = false } = {}) {
    try {
        if (global.autoblockpm !== true) return false
        if (isOwner || m.fromMe || m.isGroup || m.isNewsletter || sock.isJadiBot === true || sock.platform === 'telegram') return false
        const jid = m.chat
        if (!jid || jid === 'status@broadcast' || jid.endsWith('@g.us') || jid.endsWith('@broadcast')) return false

        const number = (await resolvePhone(sock, m.chatPn || jid).catch(() => null)) || jidNumber(m.chatPn || jid)
        const white = [].concat(global.autoblockwhitelist || []).map(digits).filter(Boolean)
        if (white.includes(digits(number)) || white.includes(digits(jidNumber(jid)))) return false
        if (await isOwnerNumber(sock, number) || await isOwnerNumber(sock, jidNumber(jid))) return false

        if (pmBlocked.has(jid)) return true
        pmBlocked.add(jid)
        if (pmBlocked.size > 2000) pmBlocked.delete(pmBlocked.values().next().value)

        if (global.autoblockmsg) {
            await sock.sendMessage(jid, { text: String(global.autoblockmsg) }).catch(() => {})
        }
        await sock.updateBlockStatus(jid, 'block')
        console.log(`[AUTOBLOCK] ${number} blocked kyunki PM bot`)
        return true
    } catch (e) {
        console.error('[AUTOBLOCK]', e?.message || e)
        return false
    }
}


// ───────── Rent bot ─────────
// global.kdb.Rent = { rentals: { <jidGrup>: { jid, name, until, added, by, plan, notified, expiredNotice, left } }, orders, seq }
// until = null -> permanen. Gate pemakaian maujood hai mein handler.js (Active agar global.sewamode = true).
export const sewaData = () => {
    const d = (global.kdb.sewa ||= {})
    d.rentals ||= {}
    d.orders ||= {}
    d.seq ||= 0
    return d
}

// check karein Rent ek Group
export const getRental = (jid) => global.kdb?.sewa?.rentals?.[jid] || null
// check karein Group abhi bhi menyewa
export const isGroupRented = (jid) => {
    const r = getRental(jid)
    return !!r && (r.until === null || r.until > Date.now())
}
// list Rent
export const listRentals = () => Object.values(global.kdb?.sewa?.rentals || {})

/** ms = null -> permanen. Agar Rent abhi bhi Active hai, Period Rent diperpanjang se Remaining waktunya. */
export function activateRental(jid, ms, { name = '', by = '', plan = '' } = {}) {
    const d = sewaData()
    const cur = d.rentals[jid]
    const now = Date.now()
    const active = !!cur && (cur.until === null || cur.until > now)

    let until
    if (ms === null) until = null
    else if (active && cur.until === null) until = null // ho chuka permanen, nahi dipersingkat
    else until = (active ? cur.until : now) + ms

    d.rentals[jid] = {
        jid, name: name || cur?.name || '', until, added: now, firstAdded: cur?.firstAdded || now,
        by: by || cur?.by || '', plan: plan || cur?.plan || '', notified: {}, expiredNotice: false
    }
    touchDB()
    return { rental: d.rentals[jid], extended: active }
}

// delete karein Rent Group
export function removeRental(jid) {
    const d = sewaData()
    if (!d.rentals[jid]) return false
    delete d.rentals[jid]
    touchDB()
    return true
}

const SEWA_TICK = 5 * 60_000
const SEWA_STAGES = [72, 24, 3] // jam pehle habis
let sewaTimer = null

async function sewaOnce(getSock) {
    const sock = getSock?.()
    if (!sock || global.sewamode !== true) return
    const now = Date.now()

    for (const r of listRentals()) {
        if (r.until === null || r.left) continue
        const left = r.until - now

        if (left <= 0) {
            if (r.expiredNotice) continue
            r.expiredNotice = true
            touchDB()
            const leave = global.sewaAutoLeave !== false
            await sock.sendMessage(r.jid, {
                text: `⌛ *PERIOD RENT BOT HABIS*\n\n${leave ? 'Bot hoga exit se is Group. ' : 'Bot nahi hoga merespon dobara pahunch gaya Rent diperpanjang. '}Ke liye memperpanjang, type karein *.sewa* phir select karein Package.`
            }).catch(() => {})
            if (leave) {
                await sleep(3000)
                await sock.groupLeave(r.jid).catch(() => {})
                r.left = true
                touchDB()
            }
            continue
        }

        if (now - r.added < 36e5) continue // send mat karein Reminder sesaat ke baad Rent paid
        const crossed = SEWA_STAGES.filter(h => left <= h * 36e5)
        if (!crossed.length) continue
        const stage = Math.min(...crossed)
        r.notified ||= {}
        if (r.notified[stage]) continue
        for (const h of crossed) r.notified[h] = true
        touchDB()
        await sock.sendMessage(r.jid, {
            text: `⏰ *REMINDER RENT BOT*\n\nPeriod Rent bot is Group mein rehta hai *${formatRemaining(r.until)}* (pahunch gaya ${formatDate(r.until)}).\nPerpanjang ke sath *.sewa* pehle habis ya.`
        }).catch(() => {})
    }
}

// pantau Period Rent & yaad dilayein/exit Group
export function startSewaWatcher(getSock) {
    if (sewaTimer) return
    setTimeout(() => sewaOnce(getSock).catch(() => {}), 45_000)
    sewaTimer = setInterval(() => sewaOnce(getSock).catch(() => {}), SEWA_TICK)
    sewaTimer.unref?.()
}


// ╔══════════════ [ gaya.js ] ══════════════╗

// Gaya Text saath ke liye Feature anime & Assistant Daily.
// B() = mota ala WhatsApp, cut() = cut Text Safe ke liye Character multi-byte.
export const B = (t) => `*${String(t ?? '')}*`
export const plain = (t) => String(t ?? '').normalize('NFKC').replace(/\s+/g, ' ').trim()
export const cut = (t, n) => {
    const a = Array.from(String(t ?? ''))
    return a.length > n ? a.slice(0, n - 1).join('') + '…' : a.join('')
}


// ╔══════════════ [ Assistant.js ] ══════════════╗

// helper Assistant Daily: save karein data per user, Date WIB, parse nominal & rupiah
export const asisten = (() => {
  // Helper saath Assistant Daily: storage per-user (db/Assistant.json), Date WIB, nominal, rupiah
  // data save hota hai mein global.kdb.Assistant (database/tools.json); read kiya gaya lazy kyunki database naya Ready ke baad start
  const D = () => (global.kdb.asisten ||= {})
  const save = () => saveDB(global.kdb)

  const get = (jid, key, fb) => (D()[jid] && D()[jid][key] !== undefined ? D()[jid][key] : fb)
  const set = (jid, key, val) => { (D()[jid] = D()[jid] || {})[key] = val; save(); return val }
  const all = () => D()

  const TZ = 'Asia/Jakarta'
  const dayKey = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
  const addDays = (k, n) => { const d = new Date(k + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
  const BULAN = ['Januari', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'Desember']
  const HARI = ['Minggu', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Sabtu']
  const fmtTanggal = (k) => { const d = new Date(k + 'T00:00:00Z'); return `${HARI[d.getUTCDay()]}, ${d.getUTCDate()} ${BULAN[d.getUTCMonth()]} ${d.getUTCFullYear()}` }

  function parseTanggal(str) {
    if (!str) return null
    const s = String(str).trim().toLowerCase()
    if (s === 'hariini') return dayKey()
    if (s === 'besok') return addDays(dayKey(), 1)
    if (s === 'kemarin') return addDays(dayKey(), -1)
    let y, mo, d, m
    if ((m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/))) [, y, mo, d] = m
    else if ((m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/))) [, d, mo, y] = m
    else return null
    y = +y; mo = +mo; d = +d
    const dt = new Date(Date.UTC(y, mo - 1, d))
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d ? dt.toISOString().slice(0, 10) : null
  }

  // 5jt, 500rb, 2,5jt, 1.500.000, 25k, 1m(iliar)
  function parseNominal(str) {
    if (str === undefined || str === null) return NaN
    let s = String(str).toLowerCase().replace(/rp\.?|\s/g, ''), mult = 1
    const suf = s.match(/(juta|jt|ribu|rb|k|miliar|m)$/)
    if (suf) { mult = { juta: 1e6, jt: 1e6, ribu: 1e3, rb: 1e3, k: 1e3, miliar: 1e9, m: 1e9 }[suf[1]]; s = s.slice(0, -suf[1].length) }
    if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); else s = s.replace(/,/g, '.')
    const n = parseFloat(s)
    return Number.isFinite(n) && /^[\d.]+$/.test(s) ? n * mult : NaN
  }
  const rupiah = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID')
  const bar = (f, len = 10) => { const on = Math.round(Math.max(0, Math.min(1, f)) * len); return '█'.repeat(on) + '░'.repeat(len - on) }
  const quotedText = (m) => ((m.quoted && (m.quoted.text || m.quoted.caption)) || '').trim()
  const mentions = (m) => [...new Set([...(m.msg?.contextInfo?.mentionedJid || []), ...(m.mentionedJid || [])])]

  return { get, set, all, dayKey, addDays, fmtTanggal, parseTanggal, parseNominal, rupiah, bar, quotedText, mentions, BULAN, HARI }
})()

// ---- Display Reply (emoji) ----
export const emo = {
  sukses: '', gagal: '', warn: '', info: '', tunggu: '',
  tanya: '', bullet: '', cabang: '', ujung: '', panah: '', bintang: '', waktu: ''
}

export const judul = (teks, e = emo.sukses) => `${e} ${String(teks).toUpperCase()} ${e}`
export const sukses = (teks) => `${emo.sukses} ${teks}`
export const gagal = (teks) => `${emo.gagal} ${teks}`
export const peringatan = (teks) => `${emo.warn} ${teks}`
export const info = (teks) => `${emo.info} ${teks}`
export const tunggu = (teks = 'Thora intezar karein ya...') => `${emo.tunggu} ${teks}`

export const contoh = (pakai) =>
  `${emo.info} Format galat\n\n${emo.tanya} Contoh:\n${pakai}\n\n${emo.bintang} Use karein format sahi wala`

// Card banayein Text berjudul
export function kartu(title, isi = [], penutup = '') {
  const ikon = [emo.info, emo.tanya, emo.waktu, emo.panah, emo.tunggu]
  const rows = isi
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([label, nilai], i) => `${ikon[i % ikon.length]} ${label} : ${nilai}`)
  const out = [judul(title), '', ...rows]
  if (penutup) out.push('', `${emo.bintang} ${penutup}`)
  return out.join('\n')
}

const GANTI = [
  [/⚠️|⚠/g, emo.warn],
  [/❌|✕|✖️|✖/g, emo.gagal],
  [/✅|✔️|✔|✓/g, emo.sukses],
  [/⛔|🚫/g, emo.gagal],
  [/☾/g, emo.sukses],
  [/┣/g, emo.cabang],
  [/┗/g, emo.ujung],
  [/➤|➜|▸/g, emo.panah],
  [/\[\s*!\s*\]|\[❗\]/g, emo.gagal]
]

// change karein Text toh gaya cute
export function cute(teks) {
  if (typeof teks !== 'string' || !teks || teks.includes('⭕')) return teks
  let out = teks
  for (const [pola, ganti] of GANTI) out = out.replace(pola, ganti)
  return out.replace(/^([ \t]*)•[ \t]+/gm, `$1${emo.bullet} `)
}

// terapkan gaya cute ke fill karein Message
export function cuteContent(content) {
  if (!content || typeof content !== 'object') return content
  for (const k of ['text', 'caption', 'footer', 'body']) {
    if (typeof content[k] === 'string') content[k] = cute(content[k])
  }
  return content
}

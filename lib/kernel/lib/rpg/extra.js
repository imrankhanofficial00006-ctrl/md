// cr: Abdul MD
// Extra Features: badge, trial premium, suggestion Owner ko, aur Tournament clan Weekly.

import { saveDB, getOwners, jidNumber } from '../core/system.js'
import { rpgStore, toPN } from '../engine/plugins.js'
import { giveReward, rewardText, fiturFmt as fmt } from '../engine/features.js'
import { resolveIds, findPremium, addPremium, phoneOf, userOf } from '../core/data.js'

// ───────────────────────── Config ─────────────────────────
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v)
const merge = (a, b) => {
    const out = { ...a }
    for (const k of Object.keys(b || {})) out[k] = isObj(a?.[k]) && isObj(b[k]) ? merge(a[k], b[k]) : b[k]
    return out
}

const DEFAULTS = {
    badge: { on: false },
    trial: { on: false, hari: 3 },
    saran: { on: true, cooldownDetik: 60, maksMenunggu: 3, maxPanjang: 500 },
    turnamen: {
        on: false,
        hariReset: 'Week',
        jamReset: 21,                  // WIB
        minAnggota: 2,                 // clan ke sath Member zyada thora nahi shamil hon
        minSkor: 1,                    // Score Min taake enter karein Rank
        skorPerMenang: 100,            // har Victory war mein periode
        skorPerExp: 1,                 // har exp clan jo up mein periode
        umumkanKe: 'semuaGrup',        // 'semuaGrup' | 'owner' | ['120363xxx@g.us']
        hadiah: [                      // PER MEMBER clan Champion 1, 2, 3
            { money: 50000, exp: 3000, limit: 10 },
            { money: 30000, exp: 2000, limit: 5 },
            { money: 15000, exp: 1000, limit: 3 }
        ]
    }
}
export const X = () => {
    const c = merge(merge(DEFAULTS, global.extraFitur || {}), global.kdb?.fitur?.cfg?.extraFitur || {})   // + Settings se command .setfitur
    c.saran = { ...c.saran, on: true }   // suggestion hamesha Active, maujood nahi hai mein .setfitur
    return c
}   // + Settings se command .setfitur

// ───────────────────────── util ─────────────────────────
const WIB = 7 * 36e5
const DAYS = ['minggu', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'sabtu']
const wib = (t = Date.now()) => new Date(t + WIB)
const dayKey = (t = Date.now()) => wib(t).toISOString().slice(0, 10)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const save = () => { try { saveDB(global.kdb) } catch { } }
const users = () => rpgStore().users
const prefixOf = () => (Array.isArray(global.prefix) ? global.prefix.find((p) => typeof p === 'string' && p) : '') || '.'

export function store() {
    const s = (global.kdb.haimiyaX ||= {})
    s.badges ||= {}      // jid -> { got: {id: ts}, cmd, streak, last, days, Champion, suggestion }
    s.saran ||= { seq: 0, list: [] }
    s.trial ||= {}       // Number -> { ids, jid, until, ended }
    s.turnamen ||= { boundary: 0, snap: {}, hist: [] }
    return s
}

const ownerJids = () => [...new Set(getOwners().map((n) => String(n).replace(/\D/g, '')).filter(Boolean))].map((n) => `${n}@s.whatsapp.net`)
const waSock = () => (global.sock && global.sock.platform !== 'telegram' ? global.sock : null)

// ═══════════════════════════════════════════════════════════
// 1. BADGE
// ═══════════════════════════════════════════════════════════
export const BADGES = [
    { id: 'pemula', e: '🌱', n: 'Pemula', d: 'Run karein 10 command', cek: (c) => c.cmd >= 10, prog: (c) => [c.cmd, 10], hadiah: { limit: 1 } },
    { id: 'aktif', e: '⚡', n: 'Active', d: 'Run karein 200 command', cek: (c) => c.cmd >= 200, prog: (c) => [c.cmd, 200], hadiah: { limit: 3 } },
    { id: 'maniak', e: '🔥', n: 'Maniak Bot', d: 'Run karein 1.000 command', cek: (c) => c.cmd >= 1000, prog: (c) => [c.cmd, 1000], hadiah: { limit: 10 } },
    { id: 'rajin', e: '📆', n: 'Hardworking', d: 'Active 7 Day berturut-turut', cek: (c) => c.streak >= 7, prog: (c) => [c.streak, 7], hadiah: { limit: 5 } },
    { id: 'setia', e: '💎', n: 'Loyal', d: 'Active 30 Day berturut-turut', cek: (c) => c.streak >= 30, prog: (c) => [c.streak, 30], hadiah: { limit: 20 } },
    { id: 'petualang', e: '🧭', n: 'Petualang', d: 'Capai level 10', cek: (c) => c.level >= 10, prog: (c) => [c.level, 10], hadiah: { limit: 3 } },
    { id: 'veteran', e: '⚔️', n: 'Veteran', d: 'Capai level 25', cek: (c) => c.level >= 25, prog: (c) => [c.level, 25], hadiah: { limit: 5 } },
    { id: 'legenda', e: '👑', n: 'Legend', d: 'Capai level 50', cek: (c) => c.level >= 50, prog: (c) => [c.level, 50], hadiah: { limit: 10 } },
    { id: 'kaya', e: '💰', n: 'Rich', d: 'Ke paas hai 1.000.000 money', cek: (c) => c.money >= 1e6, prog: (c) => [c.money, 1e6], hadiah: { limit: 3 } },
    { id: 'sultan', e: '🏦', n: 'Sultan', d: 'Ke paas hai 100.000.000 money', cek: (c) => c.money >= 1e8, prog: (c) => [c.money, 1e8], hadiah: { limit: 10 } },
    { id: 'anakclan', e: '🛡️', n: 'Bacha Clan', d: 'Join ho gaya ke ek clan', cek: (c) => c.clan, prog: (c) => [c.clan ? 1 : 0, 1], hadiah: { limit: 2 } },
    { id: 'juaraclan', e: '🏆', n: 'Champion Tournament', d: 'Clanmu Champion 1 Tournament Weekly', cek: (c) => c.juara >= 1, prog: (c) => [c.juara, 1], hadiah: { limit: 10 } },
    { id: 'premium', e: '🌟', n: 'Premium', d: 'Kabhi toh user premium', cek: (c) => c.premium, prog: (c) => [c.premium ? 1 : 0, 1], hadiah: { limit: 5 } },
    { id: 'suara', e: '📣', n: 'Penyumbang Suggestion', d: 'Send karein suggestion/request Owner ko', cek: (c) => c.saran >= 1, prog: (c) => [c.saran, 1], hadiah: { limit: 3 } }
]

export function clanOf(jid) {
    const clans = rpgStore().bridge?.legacy?.clans || {}
    return Object.values(clans).find((c) => Array.isArray(c.members) && c.members.includes(jid)) || null
}

function isPremiumNow(jid) {
    try { return !!findPremium([jidNumber(jid)]) } catch { return false }
}

function badgeRec(jid) {
    const s = store()
    return (s.badges[jid] ||= { got: {}, cmd: 0, streak: 0, last: '', days: 0, juara: 0, saran: 0 })
}

function badgeCtx(jid) {
    const r = badgeRec(jid)
    const u = users()[jid] || {}
    return {
        cmd: r.cmd, streak: r.streak, juara: r.juara, saran: r.saran,
        level: Number(u.level) || 0, money: Number(u.money) || 0,
        clan: !!clanOf(jid), premium: !!r.premiumPernah || isPremiumNow(jid)
    }
}

/** Check karein tamam badge ka jid aur dein naya wala Open. Returning list badge naya. */
export function evalBadges(jid) {
    const r = badgeRec(jid)
    const c = badgeCtx(jid)
    if (c.premium) r.premiumPernah = true
    const baru = []
    for (const b of BADGES) {
        if (r.got[b.id]) continue
        let ok = false
        try { ok = !!b.cek(c) } catch { }
        if (!ok) continue
        r.got[b.id] = Date.now()
        const u = users()[jid]
        if (u && b.hadiah) giveReward(u, b.hadiah)
        baru.push(b)
    }
    return baru
}

/** Dipanggil handler.js ke baad command Success. */
export async function trackBadge(sock, m, sender) {
    if (!X().badge.on) return
    const jid = await toPN(sock, sender)
    if (!jid || !users()[jid]) return
    const r = badgeRec(jid)
    r.cmd++
    const today = dayKey()
    if (r.last !== today) {
        r.streak = r.last === dayKey(Date.now() - 864e5) ? r.streak + 1 : 1
        r.last = today
        r.days++
    }
    const baru = evalBadges(jid)
    if (!baru.length) return
    save()
    const teks = baru.map((b) => `${b.e} *${b.n}* (${rewardText(b.hadiah)})`).join('\n')
    await m.reply(`🏅 *BADGE NAYA OPEN!*\n\n${teks}\n\nDekhein koleksimu ke sath *${prefixOf()}badge*`).catch(() => null)
}

/** Deretan emoji badge ke liye Card Profile. */
export function badgeLine(jid) {
    try {
        const got = store().badges[jid]?.got || {}
        const list = BADGES.filter((b) => got[b.id]).map((b) => b.e)
        return list.length ? list.join(' ') : '-'
    } catch { return '-' }
}

export function badgeDetail(jid) {
    evalBadges(jid)
    const r = badgeRec(jid)
    const c = badgeCtx(jid)
    const dapat = BADGES.filter((b) => r.got[b.id])
    const baris = BADGES.map((b) => {
        if (r.got[b.id]) return `✅ ${b.e} *${b.n}* — ${b.d}`
        const [a, t] = b.prog(c)
        return `🔒 ${b.e} ${b.n} — ${b.d} (${fmt(Math.min(a, t))}/${fmt(t)})`
    })
    return { dapat: dapat.length, total: BADGES.length, teks: baris.join('\n'), streak: r.streak, cmd: r.cmd }
}

// ═══════════════════════════════════════════════════════════
// 2. TRIAL PREMIUM
// ═══════════════════════════════════════════════════════════
export async function klaimTrial(sock, m, rawSender, meta = null) {
    const c = X().trial
    if (!c.on) return { ok: false, msg: 'Feature trial premium ho raha turned OFF.' }
    const ids = await resolveIds(sock, [rawSender, m.key?.participantAlt, m.key?.participantPn], meta)
    if (!ids.length) return { ok: false, msg: 'Nomormu nahi kar sakte recognized, dobara try karein chat mein Private.' }

    if (findPremium(ids)) return { ok: false, msg: 'Aap pehle hi premium, trial nahi required.' }
    const t = store().trial
    if (Object.values(t).some((e) => e.ids?.some((i) => ids.includes(i)))) {
        return { ok: false, msg: 'Trial premium sirf sakta taken bohot per user.' }
    }

    const ms = Math.max(1, Number(c.hari) || 3) * 864e5
    const label = (await phoneOf(sock, rawSender, meta)) || userOf(rawSender)
    const jid = /^\d+$/.test(label) ? `${label}@s.whatsapp.net` : rawSender
    const { entry } = addPremium(ids, label, ms, jid)
    // Reminder default H-3 / H-1: Stage H-3 dilewati taake nahi seedha Sent waqt trial naya start karein
    entry.notified = Number(c.hari) <= 1 ? { d1: true, d3: true } : { d3: true }
    t[ids[0]] = { ids, jid, until: entry.until, ended: false, start: Date.now() }
    const pn = await toPN(sock, rawSender)
    if (users()[pn]) badgeRec(pn).premiumPernah = true
    save()
    return { ok: true, hari: Number(c.hari) || 3, until: entry.until }
}

export function trialStatus(ids) {
    const e = Object.values(store().trial).find((x) => x.ids?.some((i) => ids.includes(i)))
    return e || null
}

async function trialTick() {
    const sock = waSock()
    if (!sock?.user) return
    const now = Date.now()
    let dirty = false
    for (const e of Object.values(store().trial)) {
        if (e.ended || e.until > now) continue
        // agar ho chuka diperpanjang toh premium Paid, zaroorat nahi hai Message
        const masihPremium = (() => { try { return !!findPremium(e.ids) } catch { return false } })()
        e.ended = true
        dirty = true
        if (masihPremium) continue
        const teks = `⏰ *Trial premium ended*\n\nShukriya trying Feature premium. Chahte hain continue karein? Owner se rabta karein ke liye perpanjang ya.\n\nBadge aur data RPG-mu Fixed Safe.`
        await sock.sendMessage(e.jid, { text: teks }).catch(() => null)
        await sleep(3000)
    }
    if (dirty) save()
}

// ═══════════════════════════════════════════════════════════
// 3. SUGGESTION / REQUEST
// ═══════════════════════════════════════════════════════════
export const STATUS_SARAN = {
    menunggu: '🕐 Waiting',
    diproses: '🛠️ Processed',
    selesai: '✅ Complete',
    ditolak: '❌ Rejected'
}

export function saranKirim(jid, nama, teks) {
    const c = X().saran
    if (!c.on) return { ok: false, msg: 'Feature suggestion ho raha turned OFF.' }
    teks = String(teks || '').trim()
    if (teks.length < 5) return { ok: false, msg: 'Likhein sarannya Min 5 Character.' }
    if (teks.length > c.maxPanjang) return { ok: false, msg: `Suggestion bohot lamba hai (Max ${c.maxPanjang} karakter).` }
    const s = store().saran
    const milik = s.list.filter((x) => x.jid === jid)
    const terakhir = milik.reduce((a, x) => Math.max(a, x.at), 0)
    const tunggu = terakhir + c.cooldownDetik * 1000 - Date.now()
    if (tunggu > 0) return { ok: false, msg: `Wait karein ${Math.ceil(tunggu / 1000)} second dobara pehle send karein suggestion agla / Next.` }
    if (milik.filter((x) => x.status === 'menunggu').length >= c.maksMenunggu) {
        return { ok: false, msg: `Aap abhi bhi ke paas hai ${c.maksMenunggu} suggestion jo abhi nahi read kiya gaya owner. Wait karein maujood hai jo processed pehle ya.` }
    }
    const item = { id: ++s.seq, jid, nama: nama || jidNumber(jid), teks, status: 'waiting', catatan: '', at: Date.now(), upd: Date.now() }
    s.list.push(item)
    if (s.list.length > 500) s.list.splice(0, s.list.length - 500)
    badgeRec(jid).saran++
    evalBadges(jid)
    save()
    return { ok: true, item }
}

export async function saranNotifOwner(sock, item) {
    const teks = `📩 *SUGGESTION NAYA #${item.id}*\n\nDari: ${item.nama} (@${jidNumber(item.jid)})\n\n${item.teks}\n\nReply karein ke sath:\n*${prefixOf()}setsaran ${item.id} processed|complete|rejected Note*`
    for (const o of ownerJids()) await sock.sendMessage(o, { text: teks, mentions: [item.jid] }).catch(() => null)
}

export const saranMilik = (jid) => store().saran.list.filter((x) => x.jid === jid).slice(-8).reverse()
export const saranDaftar = (status) => store().saran.list.filter((x) => !status || x.status === status).slice(-15).reverse()

export function saranSet(id, status, catatan = '') {
    const s = store().saran
    const i = s.list.findIndex((x) => x.id === Number(id))
    if (i < 0) return { ok: false, msg: `Suggestion #${id} nahi mila.` }
    if (status === 'hapus') {
        const [item] = s.list.splice(i, 1)
        save()
        return { ok: true, hapus: true, item }
    }
    if (!STATUS_SARAN[status]) return { ok: false, msg: `Status zaroori galat ek: ${Object.keys(STATUS_SARAN).join(', ')}, ya delete karein.` }
    const item = s.list[i]
    item.status = status
    item.catatan = String(catatan || '').trim()
    item.upd = Date.now()
    save()
    return { ok: true, item }
}

// ═══════════════════════════════════════════════════════════
// 4. TOURNAMENT CLAN WEEKLY
// ═══════════════════════════════════════════════════════════
const clansAll = () => rpgStore().bridge?.legacy?.clans || {}

function lastBoundary(now = Date.now()) {
    const c = X().turnamen
    const dow = Math.max(0, DAYS.indexOf(String(c.hariReset).toLowerCase()))
    const w = wib(now)
    let ms = Date.UTC(w.getUTCFullYear(), w.getUTCMonth(), w.getUTCDate(), Number(c.jamReset) || 0) - WIB
    ms -= ((w.getUTCDay() - dow + 7) % 7) * 864e5
    if (ms > now) ms -= 7 * 864e5
    return ms
}

const snapshotClans = () => Object.fromEntries(Object.entries(clansAll()).map(([id, c]) => [id, { wins: Number(c.wins) || 0, exp: Number(c.exp) || 0 }]))

export function turnamenPeringkat() {
    const c = X().turnamen
    const snap = store().turnamen.snap || {}
    return Object.entries(clansAll())
        .filter(([, cl]) => Array.isArray(cl.members) && cl.members.length >= c.minAnggota)
        .map(([id, cl]) => {
            const b = snap[id] || { wins: 0, exp: 0 }
            const menang = Math.max(0, (Number(cl.wins) || 0) - b.wins)
            const exp = Math.max(0, (Number(cl.exp) || 0) - b.exp)
            return { id, nama: cl.name, emblem: cl.emblem || '🛡️', anggota: cl.members.length, menang, exp, skor: menang * c.skorPerMenang + exp * c.skorPerExp }
        })
        .filter((x) => x.skor >= Math.max(1, c.minSkor))
        .sort((a, b) => b.skor - a.skor)
}

export const turnamenInfo = () => ({ berikutnya: lastBoundary() + 7 * 864e5, mulai: store().turnamen.boundary || null, hist: store().turnamen.hist })

async function umumkan(teks, mentions = []) {
    const sock = waSock()
    if (!sock) return
    const spec = X().turnamen.umumkanKe
    let list = []
    if (spec === 'semuaGrup') list = Object.keys(global.kdb.groups || {}).filter((j) => j.endsWith('@g.us'))
    else if (Array.isArray(spec)) list = spec
    for (const jid of list.slice(0, 40)) {
        await sock.sendMessage(jid, { text: teks, mentions }).catch(() => null)
        await sleep(2500)
    }
    for (const o of ownerJids()) await sock.sendMessage(o, { text: teks, mentions }).catch(() => null)
}

/** Close karein periode agar Limit waktunya ho chuka ke zariye (ya force = true). */
export async function turnamenTick(force = false) {
    const c = X().turnamen
    if (!c.on || !global.kdb) return false
    const t = store().turnamen
    const b = lastBoundary()
    if (!t.boundary) {
        t.boundary = b
        t.snap = snapshotClans()
        save()
        return false
    }
    if (!force && t.boundary >= b) return false

    const rank = turnamenPeringkat().slice(0, c.hadiah.length)
    const nama = (global.namebot || 'BOT').toUpperCase()
    const baris = [`🏆 *${nama} TOURNAMENT CLAN WEEKLY* 🏆`, 'Periode ended, Mubarak ke liye para Champion!', '']
    const mentions = []
    if (!rank.length) baris.push('_Belum maujood hai clan jo mencetak Score Week ye._')
    rank.forEach((r, i) => {
        const cl = clansAll()[r.id]
        const hadiah = c.hadiah[i]
        for (const mem of cl.members) {
            const u = users()[mem]
            if (u) giveReward(u, hadiah)
            if (i === 0) { const rec = badgeRec(mem); rec.juara++; evalBadges(mem) }
        }
        if (i === 0) cl.juara = (Number(cl.juara) || 0) + 1
        mentions.push(cl.leader)
        baris.push(`${['🥇', '🥈', '🥉'][i] || `${i + 1}.`} ${r.emblem} *${r.nama}* • Score ${fmt(r.skor)} (${r.menang} war Win, +${fmt(r.exp)} exp)`)
        baris.push(` Leader: @${jidNumber(cl.leader)} • Reward har Member: ${rewardText(hadiah)}`)
    })
    baris.push('', 'Periode naya started. Menangkan war aur raise karein exp clan enter hone ke liye Rank!')

    t.hist.unshift({ tgl: Date.now(), top: rank.map((r) => ({ nama: r.nama, skor: r.skor })) })
    t.hist.length = Math.min(t.hist.length, 8)
    t.boundary = force ? Math.max(b, t.boundary) : b
    t.snap = snapshotClans()
    save()
    await umumkan(baris.join('\n'), mentions)
    return true
}

// ═══════════════════════════════════════════════════════════
// pewaktu: Tournament + trial ended (ek timer sirf)
// ═══════════════════════════════════════════════════════════
if (global.__kxTimer) clearInterval(global.__kxTimer)
global.__kxTimer = setInterval(async () => {
    try {
        if (!global.kdb) return
        await turnamenTick()
        await trialTick()
    } catch (e) { console.error('[ABDUL MD-EXTRA tick]', e?.message || e) }
}, 60_000)
global.__kxTimer.unref?.()

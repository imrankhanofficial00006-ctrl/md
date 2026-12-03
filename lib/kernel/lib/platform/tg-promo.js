// cr: Abdul MD
// Send karein Notification promo Telegram berkala ke user jo ho chuka /start.

import fs from 'node:fs'
import path from 'node:path'

const FILE = path.join(process.cwd(), 'database', 'tg-subscribers.json')
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

let cache = null
let timer = null

const flush = () => {
    timer = null
    try {
        fs.mkdirSync(path.dirname(FILE), { recursive: true })
        const tmp = FILE + '.tmp'
        fs.writeFileSync(tmp, JSON.stringify({ _meta: { desc: 'Receiver Notification Telegram (user jo kabhi /start)' }, plan: cache.plan, round: cache.round, users: cache.users }, null, 2))
        fs.renameSync(tmp, FILE)
    } catch (e) { console.error('[ TG-PROMO ] Failed save karein:', e?.message || e) }
}
const save = () => { if (!timer) timer = setTimeout(flush, 500) }
process.on('exit', () => { if (timer) { clearTimeout(timer); flush() } })

const load = () => {
    if (cache) return cache
    cache = { plan: null, round: 0, users: {} }
    try {
        const j = JSON.parse(fs.readFileSync(FILE, 'utf8'))
        if (j?.users && typeof j.users === 'object') cache.users = j.users
        cache.plan = j?.plan && typeof j.plan === 'object' ? j.plan : null
        cache.round = Number(j?.round) || 0
    } catch {}
    return cache
}

/** Catat user jo /start (chat Private sirf). Enabling dobara agar pehle wala /stop. */
export function addSubscriber(from, chat) {
    if (!from?.id || chat?.type !== 'private' || from.is_bot) return false
    const d = load()
    const id = String(chat.id)
    const cur = d.users[id]
    d.users[id] = {
        id, name: [from.first_name, from.last_name].filter(Boolean).join(' ') || from.username || '', username: from.username || '',
        since: cur?.since || Date.now(), active: true
    }
    save()
    return !cur || cur.active === false
}

/** User OFF kar raha hai Notification (/stop). */
export function removeSubscriber(chatId) {
    const d = load()
    const cur = d.users[String(chatId)]
    if (!cur || cur.active === false) return false
    cur.active = false
    cur.stoppedAt = Date.now()
    save()
    return true
}

export const countSubscribers = () => Object.values(load().users).filter(u => u.active !== false).length

/** Enter karein user purana jo kabhi chat Private (Recorded database mein bot) lekin abhi maujood nahi hai mein list. */
function backfill() {
    try {
        const d = load()
        let n = 0
        for (const jid of Object.keys(global.kdb?.users || {})) {
            const m = /^(\d+)@telegram$/.exec(jid)
            if (!m || d.users[m[1]]) continue
            d.users[m[1]] = { id: m[1], name: global.kdb.users[jid]?.name || '', username: '', since: Date.now(), active: true, source: 'History' }
            n++
        }
        if (n) save()
        return n
    } catch { return 0 }
}

const DEFAULT_TEXTS = [
    '👋 Halo! Bot ini siap bantu kamu kapan saja.\n\nKetik /menu untuk melihat semua fitur, atau mau punya panel sendiri? Beli *Panel Pterodactyl* langsung di sini lewat /belipanel.',
    '🛒 *Zaroorat hai panel ke liye jalanin bot / script?*\n\nSelect karein Package, Pay karein, aur panel seedha toh. Open karein /belipanel abhi ke liye dekhein Product & Price.',
    '✨ Sudah coba fitur bot kami hari ini?\n\nKetik /menu untuk lihat semuanya, atau beli panel di /belipanel.'
]

const TZ_OFFSET_H = 7 // WIB (baghair WAGERA)
const dayKey = (ts, off) => new Date(ts + off * 3600_000).toISOString().slice(0, 10)
const dayStart = (ts, off) => Date.parse(dayKey(ts, off) + 'T00:00:00Z') - off * 3600_000 // 00.00 local mein ms UTC
const rnd = (a, b) => a + Math.random() * (b - a)

/**
 * Susun jam send karein Random ke liye ek Day (mein jam Decimal local).
 * Har kiriman berjarak >= gap jam se pehle wala, sab kuch andar [from, to].
 * Agar Remaining Day nahi load karein `n` kiriman, jumlahnya kam kiya gaya.
 */
export function planTimes(n, gap, from, to) {
    const times = []
    let lo = from
    for (let i = 0; i < n; i++) {
        const left = n - 1 - i
        const hi = to - gap * left
        if (hi < lo) break // nahi load karein dobara
        const t = rnd(lo, hi)
        times.push(t)
        lo = t + gap
    }
    return times
}

/**
 * Run karein penjadwal. Returning { stop }.
 * call(method, params) : pemanggil API Telegram (ho chuka terikat token)
 * prefix() : prefix bot, taake Button memanggil command sahi wala
 */
export function startPromo({ call, prefix = () => '.', cfg = {}, say = () => {} }) {
    const c = { enabled: true, perDay: 2, minGapHours: 6, windowStart: 8, windowEnd: 22, texts: DEFAULT_TEXTS, buttons: true, ...cfg }
    if (c.enabled === false) { say('info', 'Notification Telegram berkala Inactive (global.telegram.promo.enabled = false).'); return { stop() {} } }

    const perDay = Math.max(1, Math.min(24, Math.floor(Number(c.perDay) || 2)))
    const winA = Math.min(23, Math.max(0, Number(c.windowStart) || 0))
    const winB = Math.min(24, Math.max(winA + 0.5, Number(c.windowEnd) || 22))
    // Distance Min dipaksa load karein andar Window Time
    const gap = Math.max(0, Math.min(Number(c.minGapHours) || 0, perDay > 1 ? (winB - winA) / (perDay - 1) : 0))
    const texts = (Array.isArray(c.texts) && c.texts.length ? c.texts : DEFAULT_TEXTS).map(String)
    let stopped = false
    let tick = null
    let running = false

    const markup = () => {
        if (c.buttons === false) return undefined
        const p = prefix()
        return { inline_keyboard: [[{ text: '🛒 Buy karein Panel', callback_data: `${p}belipanel` }, { text: '📋 Menu', callback_data: `${p}menu` }]] }
    }

    // plan aaj: { day, slots: [{ at, done }] }. Created bohot per Day, save hota hai, aur nahi changed waqt restart.
    function ensurePlan() {
        const d = load()
        const now = Date.now()
        const day = dayKey(now, TZ_OFFSET_H)
        if (d.plan?.day === day) return d.plan
        const base = dayStart(now, TZ_OFFSET_H)
        const nowH = (now - base) / 3600_000
        // Day walking: mat jadwalkan mein jam jo ho chuka ke zariye (sisakan 5 minute)
        const from = Math.max(winA, nowH + 5 / 60)
        // agar Remaining Day nahi load karein tamam kiriman (mis. bot naya installed evening), kam karein jumlahnya
        let hours = []
        for (let k = perDay; k >= 1 && !hours.length; k--) { const t = planTimes(k, gap, from, winB); if (t.length === k) hours = t }
        const slots = hours.map(h => ({ at: Math.round(base + h * 3600_000), done: false }))
        d.plan = { day, slots }
        save()
        say('info', `Schedule Notification ${day}: ${slots.length ? slots.map(x => new Date(x.at).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' })).join(', ') + ' WIB' : '(maujood nahi hai, Remaining Day bohot chota hai)'}`)
        return d.plan
    }

    async function broadcast() {
        if (running || stopped) return
        running = true
        const d = load()
        try {
            backfill()
            const targets = Object.values(d.users).filter(u => u.active !== false)
            if (!targets.length) return
            const text = texts[d.round++ % texts.length] + '\n\n_Matikan Notification: /stop_'
            let ok = 0, gone = 0
            for (const u of targets) {
                if (stopped) break
                try {
                    const base = { chat_id: u.id, text, disable_web_page_preview: true, reply_markup: markup() }
                    try { await call('sendMessage', { ...base, parse_mode: 'Markdown' }) } catch (e) {
                        // Text custom ke sath format Markdown damaged -> send karein ke taur par Text normal
                        if (e?.code === 400 && /parse entities/i.test(e.message || '')) await call('sendMessage', base)
                        else throw e
                    }
                    ok++
                } catch (e) {
                    // blocked / Account missing / chat maujood nahi hai -> remove karein se list
                    if (e?.code === 403 || (e?.code === 400 && /chat not found|user is deactivated|PEER_ID_INVALID/i.test(e.message || ''))) {
                        u.active = false; u.blockedAt = Date.now(); gone++
                    } else {
                        say('warn', `Notification ke ${u.id} gagal: ${e?.message || e}`)
                    }
                }
                await sleep(60)
            }
            save()
            say('ok', `Notification Sent ke ${ok} user${gone ? `, ${gone} removed (memblokir bot)` : ''}`)
        } finally { running = false }
    }

    const LATE_MS = 60 * 60_000 // restart Late <= 1 jam abhi bhi sent, se zyada wo dilewati
    const schedule = () => {
        if (stopped) return
        const plan = ensurePlan()
        const now = Date.now()
        // slot jo terlewat door dianggap ke zariye
        for (const sl of plan.slots) if (!sl.done && now - sl.at > LATE_MS) sl.done = true
        const next = plan.slots.find(sl => !sl.done)
        const wait = next
            ? Math.max(1000, next.at - now)
            : Math.max(30_000, dayStart(now, TZ_OFFSET_H) + 24 * 3600_000 + 30_000 - now) // wait karein Day agla / Next
        tick = setTimeout(async () => {
            if (next && !next.done) {
                next.done = true // tandai pehle taake nahi Sent dobel agar Process repeating
                save()
                await broadcast().catch(e => say('error', `promo: ${e.message}`))
            }
            schedule()
        }, Math.min(wait, 2 ** 31 - 1))
    }
    ensurePlan()
    schedule()
    say('ok', `Notification Telegram Active: ${perDay}x/Day, jam Random ${winA}.00-${winB}.00 WIB, Distance min ${gap} jam, ${countSubscribers()} Receiver`)

    return { stop() { stopped = true; if (tick) clearTimeout(tick) } }
}

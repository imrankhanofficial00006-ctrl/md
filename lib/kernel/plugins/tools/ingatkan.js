// cr: Abdul MD
// Reminder. Bot bhej raha paigham chat mein jagah aap bana raha Reminder (Group mein, aap mein-tag).
//   .ingatkan 30m drink Medicine 30 minute dobara (s/second, m/minute, h/ghanta, d/din, w/hafta)
//   .ingatkan 1h30m rapat gabungan Duration
//   .ingatkan 14:30 meeting ghanta 14:30 WIB (din ye, ya kal agar ho chuka ke zariye)
//   .ingatkan kal 08:00 Sports kal ghanta 08:00 WIB (bhi: parson)
//   (dekhein list: .listingat   delete karein: .delingat <no | all>)
// Sakta hai bhi reply ek paigham: .ingatkan 2h (fill karein Reminder = paigham jo mein-reply)
import { addReminder, listReminders, userOf, formatRemaining } from '../../lib/core/data.js'
import { formatWib } from '../../lib/core/system.js'

const WIB = 7 * 36e5
const MIN_MS = 10_000
const MAX_MS = 365 * 864e5
const MAX_PER_USER = 20
const UNIT = { s: 1e3, detik: 1e3, m: 6e4, menit: 6e4, h: 36e5, jam: 36e5, d: 864e5, hari: 864e5, w: 6048e5, minggu: 6048e5 }

function parseSpan(tok) {
    const s = String(tok || '').toLowerCase()
    const re = /(\d+)\s*(detik|menit|minggu|jam|hari|s|m|h|d|w)/g
    if (s.replace(re, '').trim()) return null
    let total = 0
    let hit = false
    for (const [, n, u] of s.matchAll(re)) { total += Number(n) * UNIT[u]; hit = true }
    return hit ? total : null
}

function parseClock(tok, dayOffset, now) {
    const mm = String(tok || '').match(/^(?:jam)?(\d{1,2})[:.](\d{2})$/i)
    if (!mm) return null
    const h = Number(mm[1])
    const min = Number(mm[2])
    if (h > 23 || min > 59) return null
    const wib = new Date(now + WIB)
    let t = Date.UTC(wib.getUTCFullYear(), wib.getUTCMonth(), wib.getUTCDate() + dayOffset, h, min) - WIB
    if (dayOffset === 0 && t <= now) t += 864e5
    return t
}

const mine = (r, sender) => userOf(r.sender) === userOf(sender)

let handler = async (m, { text, command, prefix, sender, jid, reply, example }) => {
    const input = String(text || '').trim()

    // ─── banayein Reminder ───
    const tokens = input.split(/\s+/).filter(Boolean)
    const now = Date.now()
    let dayOffset = 0
    if (/^besok$/i.test(tokens[0])) { dayOffset = 1; tokens.shift() }
    else if (/^lusa$/i.test(tokens[0])) { dayOffset = 2; tokens.shift() }
    if (/^jam$/i.test(tokens[0])) tokens.shift()

    let due = parseClock(tokens[0], dayOffset, now)
    if (due !== null) tokens.shift()
    else if (dayOffset === 0) {
        const span = parseSpan(tokens[0])
        if (span !== null) { due = now + span; tokens.shift() }
    }

    if (due === null) {
        return example('30m drink Medicine | 14:30 meeting | kal 08:00 Sports | 1h30m rapat')
    }
    if (due - now < MIN_MS) return reply('Waktunya bohot zyada paas (Min 10 second).')
    if (due - now > MAX_MS) return reply('Waktunya bohot zyada door (Max 1 saal).')

    const body = tokens.join(' ').trim() || String(m.quoted?.text || '').trim()
    if (!body) return reply(`Fill karein pengingatnya kya?\nMisaal: ${prefix}${command} 30m drink Medicine\nya reply paigham phir type karein ${prefix}${command} 30m`)
    if (listReminders().filter(r => mine(r, sender)).length >= MAX_PER_USER) {
        return reply(`Reminder aktifmu ho chuka ${MAX_PER_USER} (limit Max). Delete karein pehle ke zariye ${prefix}delingat`)
    }

    addReminder({ chat: jid, sender, text: body.slice(0, 500), due })
    return reply(`⏰ Ready! Main yaad dilayein:\n"${body.slice(0, 200)}"\n\nPar *${formatWib(due)}* (${formatRemaining(due)} dobara)`)
}

handler.command = ['ingatkan']
handler.help = ['ingatkan <waktu> <teks>']
handler.tags = ['tools']

export default handler

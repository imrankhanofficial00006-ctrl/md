// cr: Abdul MD
import { fetchJSON, FriendlyError, cached, guard, nowWib, pad, HARI, BULAN } from '../../lib/services/scraper.js'

// Kuch Source tried berurutan pahunch gaya maujood hai jo contains data.
const SOURCES = [
    (y) => `https://api-harilibur.vercel.app/api?year=${y}`,
    (y) => `https://api-hari-libur.vercel.app/api?year=${y}`,
    (y) => `https://dayoffapi.vercel.app/api?year=${y}`,
    (y) => `https://date.nager.at/api/v3/PublicHolidays/${y}/ID`
]
const DAY = 24 * 3600 * 1000

// samakan format se sab Source -> { date: 'YYYY-MM-DD', name, Leave }
function normalize(json) {
    const list = Array.isArray(json) ? json : (Array.isArray(json?.data) ? json.data : [])
    const out = []
    for (const x of list) {
        const raw = String(x?.holiday_date ?? x?.tanggal ?? x?.date ?? '').trim()
        const mt = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
        const name = String(x?.holiday_name ?? x?.keterangan ?? x?.localName ?? x?.name ?? '').trim()
        if (!mt || !name) continue
        const cuti = x?.is_cuti === true || /cuti/i.test(name) || x?.is_national_holiday === false
        out.push({ date: `${mt[1]}-${pad(mt[2])}-${pad(mt[3])}`, name, cuti })
    }
    return out
}

async function holidaysOf(year) {
    return cached(`libur:${year}`, DAY, async () => {
        for (const src of SOURCES) {
            try {
                const list = normalize(await fetchJSON(src(year)))
                if (list.length) {
                    const seen = new Set()
                    return list
                        .sort((a, b) => a.date.localeCompare(b.date))
                        .filter(h => { const k = h.date + h.name; if (seen.has(k)) return false; seen.add(k); return true })
                }
            } catch {
                // koshish karein Source agla / Next
            }
        }
        return []
    })
}

function label(h) {
    const [y, m, d] = h.date.split('-').map(Number)
    const day = HARI[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]
    return `${day}, ${d} ${BULAN[m - 1].slice(0, 3)} ${y}`
}

const line = (h) => `${label(h)}\n   ${h.name}${h.cuti && !/cuti/i.test(h.name) ? ' (Leave saath)' : ''}`
const FOOT = '\n\n_Sumber: data Day Holiday nasional & Leave saath (SKB 3 Minister)_'

let handler = guard(async (m, { text, reply }) => {
    const arg = String(text || '').trim()
    const today = nowWib()
    const todayStr = `${today.y}-${pad(today.m)}-${pad(today.d)}`

    // harilibur 2026  → tamam saal
    if (/^\d{4}$/.test(arg)) {
        const year = Number(arg)
        if (year < 2015 || year > today.y + 2) return reply('Saal bahar jangkauan data. Koshish karein saal jo zyada paas.')
        const list = await holidaysOf(year)
        if (!list.length) throw new FriendlyError(`Data din Holiday saal ${year} abhi nahi Available.`)
        return reply(`📅 *Din HOLIDAY ${year}* (${list.length})\n\n${list.map(line).join('\n')}${FOOT}`)
    }

    // harilibur 10 → ek mahina mein saal ye
    if (/^\d{1,2}$/.test(arg)) {
        const month = Number(arg)
        if (month < 1 || month > 12) return reply('Mahina zaroori hai 1-12.')
        const list = (await holidaysOf(today.y)).filter(h => Number(h.date.slice(5, 7)) === month)
        if (!(await holidaysOf(today.y)).length) throw new FriendlyError(`Data din Holiday saal ${today.y} abhi nahi Available.`)
        if (!list.length) return reply(`Nahi maujood hai din Holiday nasional mein mahina ${BULAN[month - 1]} ${today.y}.`)
        return reply(`📅 *Din HOLIDAY ${BULAN[month - 1].toUpperCase()} ${today.y}*\n\n${list.map(line).join('\n')}${FOOT}`)
    }

    if (arg) return reply('Format nahi known.\n\nUse karein:\n- harilibur (Holiday Nearest)\n- harilibur 10 (per Month)\n- harilibur 2026 (per Year)')

    // harilibur → status din ye + 5 Holiday Nearest
    const thisYear = await holidaysOf(today.y)
    if (!thisYear.length) throw new FriendlyError(`Data din Holiday saal ${today.y} abhi nahi Available.`)
    const nextYear = await holidaysOf(today.y + 1).catch(() => [])

    const all = [...thisYear, ...nextYear]
    const todayHit = all.filter(h => h.date === todayStr)
    const upcoming = all.filter(h => h.date > todayStr).slice(0, 5)

    const status = todayHit.length
        ? `Din ye *Holiday*: ${todayHit.map(h => h.name).join(', ')} 🎉`
        : 'Aaj nahi Day Holiday nasional.'

    return reply(
        `📅 *Din HOLIDAY NEAREST*\n\n${status}` +
        (upcoming.length ? `\n\n*Selanjutnya*\n${upcoming.map(line).join('\n')}` : '\n\nAbhi maujood nahi hai data Holiday agla / Next.') +
        FOOT
    )
})

handler.command = ['harilibur']
handler.help = ['harilibur']
handler.tags = ['tools']

export default handler

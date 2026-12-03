// cr: Abdul MD
// Absen Daily group ke sath streak & Reward bertingkat (reset din WIB)
// .absen         absen din ye
// .topabsen rank streak Group mein ye
// Reward: Basic 1.000 + 200/din streak (Max 5.000). Bonus: din ke-7, 14, 30, 60, 100, 200, 365.
// Telat sehari = streak shuru karein se 1 dobara.
import { groupData, save, num, rupiah, wibDate, dayDiff, addMoney, rememberSock } from '../../lib/group/sosial.js'

const BONUS = { 7: 10_000, 14: 25_000, 30: 75_000, 60: 150_000, 100: 300_000, 200: 750_000, 365: 2_000_000 }
const base = (s) => Math.min(1000 + s * 200, 5000)

let handler = async (m, { sock, command, jid, reply }) => {
    rememberSock(sock)
    const g = (groupData(jid).absen ||= {}) // absen group ye sirf
    const me = num(m.sender)

    if (command === 'topabsen') {
        const top = Object.entries(g).sort((a, b) => b[1].streak - a[1].streak || b[1].total - a[1].total).slice(0, 10)
        if (!top.length) return reply('Abhi nahi maujood hai jo absen Group mein ye. Shuru karein ke sath .absen')
        return reply(`📅 *TOP STREAK ABSEN*\n\n${top.map(([id, u], i) => `${i + 1}. @${id} — 🔥 ${u.streak} Day (total ${u.total}x)`).join('\n')}`, { mentions: top.map(([, u]) => u.jid) })
    }

    const today = wibDate()
    const u = (g[me] ||= { streak: 0, total: 0, last: null, best: 0, jid: m.sender })
    u.jid = m.sender
    if (u.last === today) return reply(`Aap ho chuka absen din ye ✅\n🔥 Streak: ${u.streak} Day`)

    u.streak = u.last && dayDiff(u.last, today) === 1 ? u.streak + 1 : 1
    u.last = today
    u.total++
    u.best = Math.max(u.best, u.streak)

    const reward = base(u.streak)
    const bonus = BONUS[u.streak] || 0
    await addMoney(sock, m.sender, m.pushName, reward + bonus)
    save()

    const nextMs = Object.keys(BONUS).map(Number).find(d => d > u.streak)
    return reply(`╭─▣「 *ABSEN DAILY* 」▣─╮\n┃ 👤 @${me}\n┃ 🔥 Streak : ${u.streak} din\n┃ 🏅 Best: ${u.best} din\n┃ 📆 Total  : ${u.total}x\n╰─────────────➤\n💰 Reward: ${rupiah(reward)}${bonus ? `\n🎉 *BONUS DAY KE-${u.streak}*: +${rupiah(bonus)}` : ''}${nextMs ? `\n\n_Bonus agla / Next mein Day ke-${nextMs} (${nextMs - u.streak} Day dobara)_` : ''}`, { mentions: [m.sender] })
}

handler.command = ['absen', 'topabsen']
handler.help = ['absen', 'absen topabsen']
handler.tags = ['group']
handler.group = true

export default handler

// cr: Abdul MD
// .totalchat — list total chat sab user jo Recorded Group mein ye (urut Most)
// Misaal:
//   @user1 : 20 chat
//   @user2 : 10 chat
// .totalchat reset  — reset hitungan (admin/owner)
// Use karta hai pencatat paigham default (getMessageCounts), toh nahi zaroorat hai hook izafi.
import { getMeta, getMessageCounts, resetMessageCounts, memberId, waError } from '../../lib/platform/wa.js'
import { formatWib } from '../../lib/core/system.js'

let handler = async (m, { sock, text, jid, reply, isAdmin, isOwner }) => {
    try {
        if (/^(reset|clear)$/i.test(String(text).trim())) {
            if (!isAdmin && !isOwner) return reply(global.mess?.admin || 'Sirf Group Admin.')
            resetMessageCounts(jid)
            return reply('Hitungan chat group ye ho chuka mein-reset. Penghitungan started se nol.')
        }

        const meta = await getMeta(sock, jid, true)
        const { since, counts } = getMessageCounts(jid)

        // ek shakhs sakta hai Recorded ke sath kuch id (number & LID) → merge karein
        const used = new Set()
        const rows = []
        for (const p of meta.participants || []) {
            const keys = [...new Set([p.id, p.lid, p.phoneNumber, p.jid].filter(Boolean).map(memberId))]
            let total = 0
            for (const k of keys) { total += counts[k] || 0; used.add(k) }
            if (total > 0) rows.push({ id: p.id, label: `@${memberId(p.id)}`, total, mention: true })
        }
        // user jo kabhi chat lekin ho chuka bahir niklein se group
        for (const [k, v] of Object.entries(counts)) {
            if (!used.has(k) && v > 0) rows.push({ label: `${k} (ho chuka bahir niklein)`, total: v, mention: false })
        }

        if (!rows.length) return reply('Abhi nahi maujood hai chat jo Recorded Group mein ye.')
        rows.sort((a, b) => b.total - a.total)

        const sum = rows.reduce((n, r) => n + r.total, 0)
        const lines = rows.map(r => `${r.label} : ${r.total} chat`)

        return reply(
            `*TOTAL CHAT Group*\n\n` +
            `${lines.join('\n')}\n\n` +
            `Total : ${sum} chat se ${rows.length} user\n` +
            `_Dihitung jab se ${formatWib(since)}_`,
            { mentions: rows.filter(r => r.mention).map(r => r.id) }
        )
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['totalchat']
handler.help = ['totalchat']
handler.tags = ['group']
handler.group = true

export default handler

// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * System Economy — Leaderboard Log Terkaya
 * .kaya / .rich / .topkaya
 */
'use strict'
const eko = require('../../library/ekonomi')

let handler = async (m, { KUREZA, Reply }) => {
    const top = eko.leaderboard(10)
    if (!top.length) return Reply('Abhi maujood nahi hai data Economy bilkul Bot mein ye.')

    const medali = ['🥇', '🥈', '🥉']
    const rows = top.map((u, i) => `${medali[i] || `${i + 1}.`} @${u.jid.split('@')[0]} — *Rp${eko.fmt(u.total)}*`).join('\n')

    return KUREZA.sendMessage(
        m.chat,
        { text: `\`⌜ 🏆 Shakhs Terkaya ⌟\`\n\n${rows}`, mentions: top.map(u => u.jid) },
        { quoted: m }
    )
}

handler.command = ['kaya', 'rich', 'topkaya', 'richest', 'terkaya']
handler.help = ['kaya']
handler.tags = ['economy']

module.exports = handler

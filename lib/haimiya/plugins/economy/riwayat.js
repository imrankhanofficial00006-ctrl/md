// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * System Economy — History Transaction
 * .riwayat / .mutasi / .transaction / .history
 */
'use strict'
const eko = require('../../library/ekonomi')

let handler = async (m, { Reply }) => {
    const u = eko.getUser(m.sender)
    const list = (u.transaksi || []).slice(0, 10)
    if (!list.length) return Reply(`\`⌜ 🧾 History ⌟\`\n> ◦ Abhi nahi maujood hai Transaction Recorded.`)

    const rows = list.map(t => {
        const d = new Date(t.waktu)
        const jam = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
        return `> ◦ [${jam}] ${t.teks}`
    }).join('\n')

    return Reply(`\`⌜ 🧾 History Transaction ⌟\`\n\n${rows}`)
}

handler.command = ['riwayat', 'mutasi', 'transaction', 'history']
handler.help = ['riwayat']
handler.tags = ['economy']

module.exports = handler

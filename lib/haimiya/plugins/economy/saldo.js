// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * System Economy — Balance
 * .saldo / .money / .bal — check karein cash & bank ka khud
 */
'use strict'
const eko = require('../../library/ekonomi')

let handler = async (m, { Reply }) => {
    const u = eko.getUser(m.sender)
    const total = u.money + u.bank
    return Reply(
        `\`⌜ 💰 Wallet ⌟\`\n` +
        `> ◦ Cash  : *Rp${eko.fmt(u.money)}*\n` +
        `> ◦ Bank  : *Rp${eko.fmt(u.bank)}*\n` +
        `> ◦ Total : *Rp${eko.fmt(total)}*\n\n` +
        `> Type karein *.ekonomi* banayein dekhein list feature Economy.`
    )
}

handler.command = ['saldo', 'money', 'bal', 'cekdompet', 'dompet']
handler.help = ['saldo']
handler.tags = ['economy']

module.exports = handler

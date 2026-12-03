// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * System Economy — Shop
 * .toko / .shop — List dekhein Item
 * .beli <id> [Amount] — Buy karein Item
 * .jual <id> [Amount] — Sell karein Item (60% Price Buy karein)
 * .inventory / .inv / .tas — check karein fill karein Bag
 */
'use strict'
const eko = require('../../library/ekonomi')

let handler = async (m, { command, args, prefix, Reply }) => {
    const cmd = String(command).toLowerCase()

    if (cmd === 'toko' || cmd === 'shop') {
        const rows = eko.SHOP.map(s => `> ◦ *${s.id}* — ${s.nama}\n     Rp${eko.fmt(s.harga)} — ${s.desc}`).join('\n')
        return Reply(
            `\`⌜ 🛒 Shop ⌟\`\n\n${rows}\n\n` +
            `Khareedein: ${prefix}khareedein <id> [Amount]\n` +
            `Bechein: ${prefix}bechein <id> [Amount]`
        )
    }

    if (cmd === 'inventory' || cmd === 'inv' || cmd === 'tas') {
        const u = eko.getUser(m.sender)
        if (!u.inventory || !u.inventory.length) {
            return Reply(`\`⌜ 🎒 Inventory ⌟\`\n> ◦ Bag aap abhi bhi khali.\n> ◦ Belanja pehle mein *${prefix}toko*.`)
        }
        const rows = u.inventory.map(i => `> ◦ ${i.nama} x${i.qty}`).join('\n')
        return Reply(`\`⌜ 🎒 Inventory ⌟\`\n\n${rows}`)
    }

    // khareedein / bechein
    const itemId = String(args[0] || '').toLowerCase()
    const qty = parseInt(args[1], 10) || 1
    if (!itemId) {
        return Reply(`Format: ${prefix}${cmd} <id> [Amount]\nDekhein list id mein *${prefix}toko*.`)
    }

    const item = eko.getShopItem(itemId)
    if (!item) {
        return Reply(`Item *${itemId}* nahi maujood hai Shop mein. Dekhein *${prefix}Shop* banayein list id jo valid.`)
    }

    const result = cmd === 'beli' || cmd === 'buy'
        ? eko.buyItem(m.sender, itemId, qty)
        : eko.sellItem(m.sender, itemId, qty)

    if (!result.success) {
        return Reply(`\`⌜ ❌ Nakaam ⌟\`\n> ◦ Info : *${result.message}*`)
    }

    const u = eko.getUser(m.sender)
    return Reply(
        `\`⌜ 🛍️ ${cmd === 'beli' || cmd === 'buy' ? 'Buy karein' : 'Sell karein'} ⌟\`\n` +
        `> ◦ Status : *Kamyab*\n` +
        `> ◦ Info   : ${result.message}\n` +
        `> ◦ Balance  : *Rp${eko.fmt(u.money)}*`
    )
}

handler.command = ['toko', 'shop', 'Buy karein', 'buy', 'Sell karein', 'sell', 'inventory', 'inv', 'tas']
handler.help = ['toko', 'Buy karein <id> [Amount]', 'Sell karein <id> [Amount]', 'inventory']
handler.tags = ['economy']

module.exports = handler

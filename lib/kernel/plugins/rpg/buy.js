// cr: Abdul MD
// ───────── khareedein ─────────
// Installed se menu RPG Abdul MD (.khareedein). Use karta hai rpgDb jo tersambung Account mein user Abdul MD
// (coin = paise, bank = bank, exp = exp), toh datanya sama ke sath tamam feature RPG doosra.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'
import { priceOf, applyPurchase } from '../../lib/db/database.js'

const cmd = rpgCmd(["buy"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, text, reply, fmt, saveRpg, giveExp, prefix } = A
    initRpgUser(sender, pushname)
    if (!text) return reply(`Naam likhein item jo chahte hain bought.\nDekhein list: *${prefix}shop*`)

    const mt = text.trim().toLowerCase().match(/^(.*?)(?:\s+(\d{1,2}))?$/)
    const item = (mt[1] || '').trim()
    const harga = priceOf(item)
    if (harga === undefined) return reply(`Item nahi mila Shop mein.\nDekhein list: *${prefix}shop*`)

    const special = ['scrollclass', 'stonebless', 'essencexp', 'spiritcore', 'elixirlife'].includes(item)
    const qty = special ? 1 : Math.max(1, Math.min(99, parseInt(mt[2] || '1', 10)))
    const total = harga * qty
    const u = rpgDb[sender]
    if (u.coin < total) return reply(`💰 Paise aap nahi sirf. Zaroorat hai ${fmt(total)}, aap ke paas hai ${fmt(u.coin)}.`)

    u.coin -= total
    let note = ''
    for (let i = 0; i < qty; i++) {
        const r = applyPurchase(u, item)
        if (r && typeof r === 'object') { await giveExp(r.exp); note = r.text } else if (r) note = r
    }
    saveRpg()
    return reply(`✅ Aap buying *${item}*${qty > 1 ? ` x${qty}` : ''} seharga ${fmt(total)} coin.${note ? `\n${note}` : ''}`)
}, { tags: 'rpg', desc: 'Khareedein item se Shop' })

// ek command = naam file
export default oneCommand(cmd, 'buy')

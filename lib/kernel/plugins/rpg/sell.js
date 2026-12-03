// cr: Abdul MD
// ───────── bechein ─────────
// Installed se menu RPG Abdul MD (.bechein). Use karta hai rpgDb jo tersambung Account mein user Abdul MD
// (coin = paise, bank = bank, exp = exp), toh datanya sama ke sath tamam feature RPG doosra.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'
import { sellPrice, invTake, invCount } from '../../lib/db/database.js'

const cmd = rpgCmd(["sell"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, text, reply, fmt, saveRpg, prefix } = A
    initRpgUser(sender, pushname)
    if (!text) return reply(`Type karein naam item jo chahte hain sold. Misaal: *${prefix}bechein Potion*\nSell karein bohot: *${prefix}bechein Meat 3* / *${prefix}bechein Meat all*`)

    const u = rpgDb[sender]
    const mt = text.trim().toLowerCase().match(/^(.*?)(?:\s+(\d{1,3}|all))?$/)
    const name = (mt[1] || '').trim()
    const have = invCount(u, name)
    if (!have) return reply(`Aap nahi ke paas hai item *${name}* ke liye sold.`)

    const qty = mt[2] === 'all' ? have : Math.min(have, Math.max(1, parseInt(mt[2] || '1', 10)))
    const harga = sellPrice(name) * qty
    invTake(u, name, qty)
    u.coin += harga
    saveRpg()
    return reply(`💸 Aap selling *${name}*${qty > 1 ? ` x${qty}` : ''}\n+💰 ${fmt(harga)} Coins`)
}, { tags: 'rpg', desc: 'Bechein item ke System' })

// ek command = naam file
export default oneCommand(cmd, 'sell')

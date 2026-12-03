// cr: Abdul MD
// ───────── shop ─────────
// Installed se menu RPG Abdul MD (.shop). Use karta hai rpgDb jo tersambung Account mein user Abdul MD
// (coin = paise, bank = bank, exp = exp), toh datanya sama ke sath tamam feature RPG doosra.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'
import { SHOP, SHOP_ALIAS } from '../../lib/db/database.js'

const cmd = rpgCmd(["shop"], async (A) => {
    const { initRpgUser, sender, pushname, text, reply, fmt, prefix } = A
    initRpgUser(sender, pushname)
    const key = SHOP_ALIAS[String(text || '').trim().toLowerCase().replace(/\s+/g, '')]
    if (!key) {
        const cats = Object.entries(SHOP).map(([k, c], i) => `${i + 1}. *${c.title}* → ${prefix}shop ${k}`).join('\n')
        return reply(`🛒 *SHOP RPG Bunyadi*\n\n📦 *Category Available:*\n${cats}\n\nMisaal: *${prefix}shop weapon*\nBuy karein item: *${prefix}khareedein <naam item>*`)
    }
    const cat = SHOP[key]
    const list = Object.entries(cat.items).map(([n, p]) => `• ${n} — ${fmt(p)} coin`).join('\n')
    return reply(`🛒 *${cat.title}*\n\n${list}\n\nBuy karein: *${prefix}khareedein <naam item>* (misaal: ${prefix}buy ${Object.keys(cat.items)[0]})`)
}, { tags: 'rpg', desc: 'Shop bunyadi RPG' })

// ek command = naam file
export default oneCommand(cmd, 'shop')

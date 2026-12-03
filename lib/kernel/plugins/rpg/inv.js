// cr: Abdul MD
// ───────── inv ─────────
// Installed se menu RPG Abdul MD (.inv). Use karta hai rpgDb jo tersambung Account mein user Abdul MD
// (coin = paise, bank = bank, exp = exp), toh datanya sama ke sath tamam feature RPG doosra.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'
import { invSummary } from '../../lib/db/database.js'

const cmd = rpgCmd(["inv"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, fmt, prefix } = A
    initRpgUser(sender, pushname)
    const u = rpgDb[sender]
    const items = invSummary(u)
    const status = `💰 Coin: ${fmt(u.coin)} | 🏦 Bank: ${fmt(u.bank)}\n⚔️ Weapon: ${u.weapon || '-'} | 🛡️ Armor: ${u.armor || '-'}`
    if (!items.length) return reply(`🎒 *INVENTORY*\n\n${status}\n\nBag aap khali.`)
    return reply(`🎒 *INVENTORY*\n\n${status}\n\n${items.map(([n, c]) => `• ${n} x${c}`).join('\n')}\n\nUse karein: *${prefix}equip <item>* ke liye installing\nUse karein: *${prefix}bechein <item>* ke liye selling`)
}, { tags: 'rpg', desc: 'Dekhein inventory' })

// ek command = naam file
export default oneCommand(cmd, 'inv')

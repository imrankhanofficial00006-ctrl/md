// cr: Abdul MD
// ───────── cook ─────────
// Installed se menu RPG Abdul MD (.cook). Use karta hai rpgDb jo tersambung Account mein user Abdul MD
// (coin = paise, bank = bank, exp = exp), toh datanya sama ke sath tamam feature RPG doosra.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'
import { RECIPES } from '../../lib/db/database.js'

const cmd = rpgCmd(["cook"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, text, reply, saveRpg, prefix } = A
    initRpgUser(sender, pushname)
    const key = String(text || '').trim().toLowerCase()
    if (!key) return reply(`Naam likhein Recipe: example *${prefix}cook supikan*\nDekhein Recipe: *${prefix}cookbook*`)
    const r = RECIPES[key]
    if (!r) return reply(`Recipe *${key}* nahi known.\nDekhein Recipe: *${prefix}cookbook*`)

    const u = rpgDb[sender]
    const pick = []
    for (const n of r.need) {
        const idx = u.inv.findIndex((it, i) => !pick.includes(i) && (n.prefix ? String(it).toLowerCase().startsWith(n.match) : String(it).toLowerCase() === n.match))
        if (idx === -1) return reply(`🍲 Material kam ke liye *${key}*.\nButuh: ${r.label}`)
        pick.push(idx)
    }
    u.inv = u.inv.filter((_, i) => !pick.includes(i))
    u.inv.push(`masakan:${key}`)
    saveRpg()
    return reply(`🍲 Aap cooking *${key}*!`)
}, { tags: 'rpg', desc: 'Cook Food se Recipe' })

// ek command = naam file
export default oneCommand(cmd, 'cook')

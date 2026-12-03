// cr: Abdul MD
// ───────── farm ─────────
// Installed se menu RPG Abdul MD (.farm). Use karta hai rpgDb jo tersambung Account mein user Abdul MD
// (coin = paise, bank = bank, exp = exp), toh datanya sama ke sath tamam feature RPG doosra.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["farm"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg, msToTime } = A
    initRpgUser(sender, pushname)
    const u = rpgDb[sender]
    const now = Date.now()
    const remaining = 60000 - (now - (u.lastFarm || 0))
    if (remaining > 0) return reply(`🌱 Plant abhi nahi Ready Harvest. Intezar karein *${msToTime(remaining)}* dobara.`)
    const hasil = ['gandum', 'apel'][Math.floor(Math.random() * 2)]
    u.inv.push(hasil)
    u.lastFarm = now
    saveRpg()
    return reply(`🌾 Aap memanen *${hasil}*!`)
}, { tags: 'rpg', desc: 'Bertani, Harvest gandum/Apple' })

// ek command = naam file
export default oneCommand(cmd, 'farm')

// cr: Abdul MD
// ───────── hunt ─────────
// Installed se menu RPG Abdul MD (.hunt). Use karta hai rpgDb jo tersambung Account mein user Abdul MD
// (coin = paise, bank = bank, exp = exp), toh datanya sama ke sath tamam feature RPG doosra.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["hunt"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg, msToTime, giveExp } = A
    initRpgUser(sender, pushname)
    const u = rpgDb[sender]
    const now = Date.now()
    const cooldown = 1000 * 60 * 60
    const remaining = cooldown - (now - (u.huntCooldown || 0))
    if (remaining > 0) return reply(`🕒 Aap zaroorat hai rest.\nWait karein *${msToTime(remaining)}* dobara.`)

    const drops = ['daging', 'Leather', 'tulang']
    const drop = drops[Math.floor(Math.random() * drops.length)]
    u.inv.push(drop)
    u.huntCooldown = now
    saveRpg()
    await giveExp(50)
    return reply(`🏹 Aap berburu aur mila:\n+🎒 ${drop}\n+⭐ 50 exp`)
}, { tags: 'rpg', desc: 'Berburu, sakta hai drop + exp' })

// ek command = naam file
export default oneCommand(cmd, 'hunt')

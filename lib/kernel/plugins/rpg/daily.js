// cr: Abdul MD
// ───────── daily ─────────
// Installed se menu RPG Abdul MD (.daily). Use karta hai rpgDb jo tersambung Account mein user Abdul MD
// (coin = paise, bank = bank, exp = exp), toh datanya sama ke sath tamam feature RPG doosra.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["daily"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg, msToTime, giveExp } = A
    initRpgUser(sender, pushname)
    const u = rpgDb[sender]
    const now = Date.now()
    const cooldown = 1000 * 60 * 60 * 24
    const remaining = cooldown - (now - (u.dailyCooldown || 0))
    if (remaining > 0) return reply(`🕒 Aap ho chuka klaim din ye!\nWait karein *${msToTime(remaining)}* dobara.`)

    const reward = { coin: 300, exp: 120 }
    u.coin += reward.coin
    u.dailyCooldown = now
    saveRpg()
    await giveExp(reward.exp)
    return reply(`🎁 *Daily Reward*\n+💰 ${reward.coin} koin\n+⭐ ${reward.exp} exp`)
}, { tags: 'rpg', desc: 'Klaim Daily Reward' })

// ek command = naam file
export default oneCommand(cmd, 'daily')

// cr: Abdul MD
// ───────── bossfight ─────────
// Dipecah se plugins/rpg/tempur.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdBossfight = rpgCmd(["bossfight"], async (A) => {
    const { reply, rpgDb, saveRpg } = A
    switch (0) {
        default:
            {
              global.bossHp = global.bossHp || 500
              let dmg = 100 + Math.floor(Math.random() * 100)
              global.bossHp -= dmg
              if (global.bossHp <= 0) {
                global.bossHp = 0
                reply(`👑 Boss defeated! Sab player +500 EXP`)
                for (let id in rpgDb) rpgDb[id].exp += 500
                saveRpg()
              } else {
                reply(`⚔️ Aap attacking boss aur de raha hai ${dmg} DMG.\nRemaining HP Boss: ${global.bossHp}`)
              }
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdBossfight, 'bossfight')

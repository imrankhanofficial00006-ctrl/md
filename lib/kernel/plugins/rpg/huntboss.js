// cr: Abdul MD
// ───────── huntboss ─────────
// Dipecah se plugins/rpg/tempur.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdHuntboss = rpgCmd(["huntboss"], async (A) => {
    const { initRpgUser, sender, pushname, reply, rpgDb, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let dmg = Math.floor(Math.random() * 80) + 70
              global.bossHuntHp = global.bossHuntHp || 1000
              global.bossHuntHp -= dmg

              if (global.bossHuntHp <= 0) {
                global.bossHuntHp = 0
                reply(`🏆 Boss defeated! Sab pemburu +1000 EXP`)
                for (let id in rpgDb) rpgDb[id].exp += 1000
                saveRpg()
              } else {
                reply(`🎯 Aap Attack boss, DMG: ${dmg}. Remaining HP: ${global.bossHuntHp}`)
              }
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdHuntboss, 'huntboss')

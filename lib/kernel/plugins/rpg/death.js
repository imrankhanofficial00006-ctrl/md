// cr: Abdul MD
// ───────── death ─────────
// Dipecah se plugins/rpg/Adventure.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdDeath = rpgCmd(["death"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              if (user.hp && user.hp <= 0) {
                reply(`☠️ Aap ho chuka Dead! Istemal karein *revive* ke liye bangkit.`)
                break
              }

              user.hp = 0
              user.coin = Math.floor(user.coin * 0.5)
              reply(`☠️ Aap killed...\nKoinmu kam ho gaya toh ${user.coin}. Istemal karein *revive* ke liye Alive wapis.`)
              saveRpg()
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdDeath, 'death')

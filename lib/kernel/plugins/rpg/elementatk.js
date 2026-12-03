// cr: Abdul MD
// ───────── elementatk ─────────
// Dipecah se plugins/rpg/Character.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdElementatk = rpgCmd(["elementatk"], async (A) => {
    const { initRpgUser, sender, pushname, text, m, reply, rpgDb, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              if (!text || !m.quoted) return reply(`Istemal karein: *elementatk [attack]* (reply target)`)

              let user = rpgDb[sender]
              let elemen = user.element || 'baghair elemen'
              let damage = 30 + (user.element === 'api' ? 20 : 0)

              let target = m.quoted.sender
              initRpgUser(target)
              rpgDb[target].hp -= damage
              saveRpg()
              reply(`🌪️ Aap attacking ke sath elemen *${elemen}*!\nTarget kehilangan ${damage} HP.`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdElementatk, 'elementatk')

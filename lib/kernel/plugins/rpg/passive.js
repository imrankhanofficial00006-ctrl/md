// cr: Abdul MD
// ───────── passive ─────────
// Dipecah se plugins/rpg/Character.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdPassive = rpgCmd(["passive"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let passive = rpgDb[sender].passive || 'Abhi maujood nahi hai'
              reply(`🌀 *Skill Pasif:* ${passive}`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdPassive, 'passive')

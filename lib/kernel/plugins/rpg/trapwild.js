// cr: Abdul MD
// ───────── trapwild ─────────
// Dipecah se plugins/rpg/bertahan.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdTrapwild = rpgCmd(["trapwild"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              rpgDb[sender].trapwild = true
              saveRpg()
              reply(`🪤 Jebakan Animal liar ho chuka installed.`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdTrapwild, 'trapwild')

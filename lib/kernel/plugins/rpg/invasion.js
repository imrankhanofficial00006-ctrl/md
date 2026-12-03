// cr: Abdul MD
// ───────── invasion ─────────
// Dipecah se plugins/rpg/tempur.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdInvasion = rpgCmd(["invasion"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              reply(`⚔️ Aap start kar raha hai invasi ke Region Enemy! Istemal karein *duel* ke liye attacking target.`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdInvasion, 'invasion')

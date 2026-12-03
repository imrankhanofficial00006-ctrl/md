// cr: Abdul MD
// ───────── puzzle ─────────
// Dipecah se plugins/rpg/Story.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdPuzzle = rpgCmd(["puzzle"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              const teka = `❓ *RIDDLE RPG*
 Main ke paas hai Face lekin nahi sakta hai dekh raha hai.
 Main ke paas hai Hand lekin nahi sakta hai meraih.
 Kaun hai main?`

              reply(teka)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdPuzzle, 'puzzle')

// cr: Abdul MD
// ───────── riddle ─────────
// Dipecah se plugins/rpg/Story.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdRiddle = rpgCmd(["riddle"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              let soal = `❓ Main ke paas hai Foot lekin nahi sakta hai Road. Kaun main?`
              reply(soal)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdRiddle, 'riddle')

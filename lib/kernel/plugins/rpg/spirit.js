// cr: Abdul MD
// ───────── spirit ─────────
// Dipecah se plugins/rpg/Character.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdSpirit = rpgCmd(["spirit"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              reply(`🪶 Aap memanggil roh petarung! Mein 1 ghanta aage, DMG +20.`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdSpirit, 'spirit')

// cr: Abdul MD
// ───────── lore ─────────
// Dipecah se plugins/rpg/Story.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdLore = rpgCmd(["lore"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              reply(`📖 *LORE WORLD RPG*\nMein Era kuno, 4 elemen bertarung merebut World...`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdLore, 'lore')

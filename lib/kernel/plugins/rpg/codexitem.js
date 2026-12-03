// cr: Abdul MD
// ───────── codexitem ─────────
// Dipecah se plugins/rpg/Story.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdCodexitem = rpgCmd(["codexitem"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              reply(`📚 *KODEX ITEM:*\n- Potion: +50 HP\n- Key: Kholein Chest\n- Bone: Material alchemy`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdCodexitem, 'codexitem')

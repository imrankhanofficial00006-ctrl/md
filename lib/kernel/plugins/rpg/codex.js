// cr: Abdul MD
// ───────── codex ─────────
// Dipecah se plugins/rpg/Story.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdCodex = rpgCmd(["codex"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              reply(`📜 *KODEX ITEM RPG*

 - 🗡️ Sword → +atk
 - 🛡️ armor → +def
 - 🧪 Potion → pulih HP
 - 💀 Bone + Leather → Potion (via *alchemy*)`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdCodex, 'codex')

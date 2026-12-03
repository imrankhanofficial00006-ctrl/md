// cr: Abdul MD
// ───────── cookbook ─────────
// Dipecah se plugins/rpg/bertahan.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdCookbook = rpgCmd(["cookbook"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              reply(`📖 *Recipe Dish:*\n- supikan = Fish (nateeja .fish) + air (Free)\n- nasiherba = Rice (gandum nateeja .farm) + herba (nateeja .forage)\n\nCook ke sath: *.cook <naam resep>*`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdCookbook, 'cookbook')

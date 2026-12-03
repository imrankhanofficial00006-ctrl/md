// cr: Abdul MD
// ───────── rumor ─────────
// Dipecah se plugins/rpg/Story.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdRumor = rpgCmd(["rumor"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              let r = ['💀 Penjaga Kuil telah bangkit!', '🎁 Event Treasure hoga appeared kal!', '🌪️ Badai di Gunung Utara!']
              reply(`💬 *RUMOR TERSEBAR:*\n${r[Math.floor(Math.random() * r.length)]}`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdRumor, 'rumor')

// cr: Abdul MD
// ───────── zombieevent ─────────
// Dipecah se plugins/rpg/tempur.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdZombieevent = rpgCmd(["zombieevent"], async (A) => {
    const { rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              for (let id in rpgDb) {
                rpgDb[id].hp = Math.max(1, rpgDb[id].hp - 20)
              }
              saveRpg()
              reply(`🧟 Wabah zombie! Sab Player kehilangan 20 HP!`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdZombieevent, 'zombieevent')

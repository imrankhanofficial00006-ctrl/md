// cr: Abdul MD
// ───────── mine ─────────
// Dipecah se plugins/rpg/bertahan.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdMine = rpgCmd(["mine"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let item = Math.random() < 0.5 ? 'Stone' : 'Gold'
              rpgDb[sender].inv.push(item)
              saveRpg()
              reply(`⛏️ Aap menambang aur hasil kar raha hai *${item}*!`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdMine, 'mine')

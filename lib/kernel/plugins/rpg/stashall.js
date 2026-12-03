// cr: Abdul MD
// ───────── stashall ─────────
// Dipecah se plugins/rpg/Storage.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdStashall = rpgCmd(["stashall"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              rpgDb[sender].storage = rpgDb[sender].storage || []
              rpgDb[sender].storage.push(...rpgDb[sender].inv)
              rpgDb[sender].inv = []
              saveRpg()
              reply(`📦 Sab item dipindah ke storage.`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdStashall, 'stashall')

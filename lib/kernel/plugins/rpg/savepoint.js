// cr: Abdul MD
// ───────── savepoint ─────────
// Dipecah se plugins/rpg/Adventure.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdSavepoint = rpgCmd(["savepoint"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              rpgDb[sender].savePoint = Date.now()
              saveRpg()
              reply(`💾 Aap menyentuh *Save Point*. Progresmu save hota hai.`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdSavepoint, 'savepoint')

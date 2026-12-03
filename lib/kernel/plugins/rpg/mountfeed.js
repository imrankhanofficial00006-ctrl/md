// cr: Abdul MD
// ───────── mountfeed ─────────
// Dipecah se plugins/rpg/bertahan.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdMountfeed = rpgCmd(["mountfeed"], async (A) => {
    const { initRpgUser, sender, pushname, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              reply(`🧲 Tungganganmu diya gaya eat aur mehsoos kar raha hai khush.`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdMountfeed, 'mountfeed')

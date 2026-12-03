// cr: Abdul MD
// ───────── defend ─────────
// Dipecah se plugins/rpg/tempur.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdDefend = rpgCmd(["defend"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              if (!rpgDb[sender].build) return reply(`🧱 Aap abhi nahi ke paas hai markas.`)
              let bonus = 50
              rpgDb[sender].def += bonus
              saveRpg()
              reply(`🛡️ Aap memperkuat markas. DEF badh gaya ${bonus}`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdDefend, 'defend')

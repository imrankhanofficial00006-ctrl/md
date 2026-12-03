// cr: Abdul MD
// ───────── stat ─────────
// Dipecah se plugins/rpg/Character.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdStat = rpgCmd(["stat"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let u = rpgDb[sender]
              reply(`📊 *STAT CHARACTER*
 💪 ATK: ${u.weapon ? 30 : 10}
            🛡️ DEF: ${u.armor ? 25 : 10}
            ⚡ SPD: ${u.class === 'archer' ? 20 : 10}
            `)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdStat, 'stat')

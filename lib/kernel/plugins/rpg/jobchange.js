// cr: Abdul MD
// ───────── jobchange ─────────
// Dipecah se plugins/rpg/Character.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdJobchange = rpgCmd(["jobchange"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              if (rpgDb[sender].level < 10) return reply(`🔒 Zaroorat hai level 10 ke liye badlein class.`)
              rpgDb[sender].class = null
              saveRpg()
              reply(`🧠 Aap sakta hai select kar raha hai class naya ke sath command *class [naam]*`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdJobchange, 'jobchange')

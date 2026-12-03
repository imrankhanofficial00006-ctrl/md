// cr: Abdul MD
// ───────── curse ─────────
// Dipecah se plugins/rpg/tempur.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdCurse = rpgCmd(["curse"], async (A) => {
    const { initRpgUser, sender, pushname, m, reply, rpgDb, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              if (!m.quoted) return reply(`reply target ke liye dikutuk.`)
              let target = m.quoted.sender
              initRpgUser(target)
              rpgDb[target].curse = true
              saveRpg()
              reply(`👻 Target ho chuka dikutuk. Effect negatif hoga on!`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdCurse, 'curse')

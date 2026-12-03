// cr: Abdul MD
// ───────── debuff ─────────
// Dipecah se plugins/rpg/tempur.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdDebuff = rpgCmd(["debuff"], async (A) => {
    const { m, reply, initRpgUser, rpgDb, saveRpg } = A
    switch (0) {
        default:
            {
              if (!m.quoted) return reply('reply target ke liye diya gaya debuff.')
              let target = m.quoted.sender
              initRpgUser(target)
              rpgDb[target].debuff = 'burn'
              saveRpg()
              reply(`🔥 Enemy terkena Effect *burn*!`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdDebuff, 'debuff')

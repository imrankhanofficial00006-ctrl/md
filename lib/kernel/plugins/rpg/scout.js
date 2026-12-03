// cr: Abdul MD
// ───────── scout ─────────
// Dipecah se plugins/rpg/tempur.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdScout = rpgCmd(["scout"], async (A) => {
    const { m, reply, initRpgUser, rpgDb } = A
    switch (0) {
        default:
            {
              if (!m.quoted) return reply('reply target ke liye diintai.')
              let target = m.quoted.sender
              initRpgUser(target)
              let loc = rpgDb[target].location || 'secret'
              reply(`🔍 Location Enemy: ${loc}`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdScout, 'scout')

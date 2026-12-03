// cr: Abdul MD
// ───────── roleplay ─────────
// Dipecah se plugins/rpg/Story.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdRoleplay = rpgCmd(["roleplay"], async (A) => {
    const { initRpgUser, sender, pushname, text, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              if (!text) {
                reply(`Type karein text RP-mu. Misaal: *roleplay main hug Dragon jo injured...*`)
                break
              }

              reply(`🎭 *${pushname} beraksi:*\n_${text}_`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdRoleplay, 'roleplay')

// cr: Abdul MD
// ───────── spy ─────────
// Dipecah se plugins/rpg/tempur.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdSpy = rpgCmd(["spy"], async (A) => {
    const { m, reply, initRpgUser, rpgDb } = A
    switch (0) {
        default:
            {
              if (!m.quoted) return reply('reply target jo chahte hain diintai.')
              let target = m.quoted.sender
              initRpgUser(target)
              let lokasi = rpgDb[target].location || 'nahi known'
              reply(`🕵️ Target maujood hai mein: *${lokasi}*`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdSpy, 'spy')

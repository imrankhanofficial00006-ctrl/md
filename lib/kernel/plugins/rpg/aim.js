// cr: Abdul MD
// ───────── aim ─────────
// Dipecah se plugins/rpg/tempur.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdAim = rpgCmd(["aim"], async (A) => {
    const { m, reply, initRpgUser, rpgDb, saveRpg } = A
    switch (0) {
        default:
            {
              if (!m.quoted) return reply('reply target Enemy.')
              let target = m.quoted.sender
              initRpgUser(target)
              rpgDb[target].hp -= 50
              saveRpg()
              reply(`🎯 Aap membidik aur attacking ${target}, -50 HP!`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdAim, 'aim')

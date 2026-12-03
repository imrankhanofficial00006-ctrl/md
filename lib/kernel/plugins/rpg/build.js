// cr: Abdul MD
// ───────── build ─────────
// Dipecah se plugins/rpg/Character.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdBuild = rpgCmd(["build"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              if (user.build) return reply(`🏠 Aap ho chuka ke paas hai markas: *${user.build}*`)

              user.coin -= 500
              user.build = 'markas Wood'
              saveRpg()
              reply(`🧱 Aap building *markas Wood*. (+rest, +safezone)`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdBuild, 'build')

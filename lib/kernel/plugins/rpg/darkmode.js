// cr: Abdul MD
// ───────── darkmode ─────────
// Dipecah se plugins/rpg/Adventure.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdDarkmode = rpgCmd(["darkmode"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              user.mode = 'dark'
              saveRpg()
              reply(`🌑 Aap memasuki *DARK MODE RPG*... Effect negatif increased mein night din.`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdDarkmode, 'darkmode')

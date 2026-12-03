// cr: Abdul MD
// ───────── medal ─────────
// Dipecah se plugins/rpg/Character.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdMedal = rpgCmd(["medal"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              user.medal ||= []

              if (!user.medal.length) return reply(`🎖️ Aap abhi nahi ke paas hai Medal.`)

              reply(`🎖️ *MEDAL-MU:*\n${user.medal.map(m => `🏅 ${m}`).join('\n')}`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdMedal, 'medal')

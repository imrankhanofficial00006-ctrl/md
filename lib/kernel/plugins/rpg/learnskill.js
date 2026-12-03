// cr: Abdul MD
// ───────── learnskill ─────────
// Dipecah se plugins/rpg/Character.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdLearnskill = rpgCmd(["learnskill"], async (A) => {
    const { initRpgUser, sender, pushname, text, reply, rpgDb, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              const skillList = ['fireball', 'heal', 'iceblast']
              if (!text || !skillList.includes(text)) return reply(`Skill Available: ${skillList.join(', ')}`)
              rpgDb[sender].skill = text
              saveRpg()
              reply(`🎓 Aap mempelajari skill *${text}*`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdLearnskill, 'learnskill')

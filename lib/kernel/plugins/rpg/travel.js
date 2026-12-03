// cr: Abdul MD
// ───────── travel ─────────
// Dipecah se plugins/rpg/Adventure.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdTravel = rpgCmd(["travel"], async (A) => {
    const { initRpgUser, sender, pushname, text, reply, rpgDb, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              const lokasi = ['hutan', 'Village', 'Mountain', 'kuil']
              if (!text || !lokasi.includes(text.toLowerCase())) {
                return reply(`🌍 Location Available: ${lokasi.join(', ')}`)
              }
              rpgDb[sender].location = text.toLowerCase()
              saveRpg()
              reply(`🧭 Aap moved ke *${text}*.`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdTravel, 'travel')

// cr: Abdul MD
// ───────── element ─────────
// Dipecah se plugins/rpg/Character.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdElement = rpgCmd(["element"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, text, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]

              if (user.element) {
                reply(`🔮 Elemenmu ho chuka selected: *${user.element}*`)
                break
              }

              const pilihan = ['api', 'air', 'Soil', 'angin']
              if (!text || !pilihan.includes(text.toLowerCase())) {
                reply(`Chunein elemen: *api*, *air*, *Soil*, *Wind*\nMisaal: *element api*`)
                break
              }

              user.element = text.toLowerCase()
              saveRpg()
              reply(`✅ Elemenmu abhi: *${user.element}*`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdElement, 'element')

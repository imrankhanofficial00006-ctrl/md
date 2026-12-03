// cr: Abdul MD
// ───────── class ─────────
// Dipecah se plugins/rpg/Character.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdClass = rpgCmd(["class"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, text, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              if (user.class) return reply(`🧝‍♂️ Aap ho chuka select kar raha hai Class: *${user.class}*`)
              if (!text) return reply(`Class Available: *knight*, *mage*, *archer*`)

              let pilihan = ['knight', 'mage', 'archer']
              if (!pilihan.includes(text.toLowerCase())) return reply(`Class ghalat hai.`)

              user.class = text.toLowerCase()
              saveRpg()
              reply(`✅ Aap abhi ek *${user.class}*!`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdClass, 'class')

// cr: Abdul MD
// ───────── recycle ─────────
// Dipecah se plugins/rpg/Storage.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdRecycle = rpgCmd(["recycle"], async (A) => {
    const { initRpgUser, sender, pushname, text, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              if (!text || !rpgDb[sender].inv.includes(text)) return reply(`Item *${text}* nahi maujood hai.`)
              rpgDb[sender].inv = rpgDb[sender].inv.filter(i => i !== text)
              rpgDb[sender].inv.push('fragmen')
              saveRpg()
              reply(`♻️ Item *${text}* dihancurkan toh *fragmen*!`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdRecycle, 'recycle')

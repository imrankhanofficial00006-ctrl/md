// cr: Abdul MD
// ───────── exchange ─────────
// Dipecah se plugins/rpg/Economy.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdExchange = rpgCmd(["exchange"], async (A) => {
    const { initRpgUser, sender, pushname, text, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              if (!text || !rpgDb[sender].inv.includes(text)) return reply(`Aap nahi ke paas hai item *${text}*`)
              rpgDb[sender].inv = rpgDb[sender].inv.filter(i => i !== text)
              rpgDb[sender].coin += 200
              saveRpg()
              reply(`🪙 Aap exchange karein *${text}* toh 200 Coins.`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdExchange, 'exchange')

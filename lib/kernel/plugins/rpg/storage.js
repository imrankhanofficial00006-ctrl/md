// cr: Abdul MD
// ───────── storage ─────────
// Dipecah se plugins/rpg/Storage.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdStorage = rpgCmd(["storage"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, text, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              user.storage ||= []

              if (!text) {
                reply(`Type karein naam item jo chahte hain save hota hai. Misaal: *storage Potion*`)
                break
              }

              let idx = user.inv.indexOf(text)
              if (idx === -1) {
                reply(`Item *${text}* nahi maujood hai di inventory.`)
                break
              }

              user.inv.splice(idx, 1)
              user.storage.push(text)
              saveRpg()

              reply(`📦 Aap save kar raha hai *${text}* ke mein Storage.`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdStorage, 'storage')

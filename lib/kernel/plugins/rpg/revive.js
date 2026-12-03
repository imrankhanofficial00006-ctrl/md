// cr: Abdul MD
// ───────── revive ─────────
// Dipecah se plugins/rpg/Adventure.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdRevive = rpgCmd(["revive"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              if (user.hp > 0) return reply(`❤️ Aap abhi bhi Alive.`)

              if (user.coin < 200) return reply(`💰 Zaroorat hai 200 Coins ke liye Alive wapis.`)

              user.coin -= 200
              user.hp = 100
              saveRpg()
              reply(`💉 Aap bangkit wapis ke sath 100 HP.`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdRevive, 'revive')

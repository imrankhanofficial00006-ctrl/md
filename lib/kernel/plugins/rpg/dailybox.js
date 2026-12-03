// cr: Abdul MD
// ───────── dailybox ─────────
// Dipecah se plugins/rpg/Storage.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdDailybox = rpgCmd(["dailybox"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let u = rpgDb[sender]
              let now = Date.now()
              if (u.lastBox && now - u.lastBox < 86400000) return reply(`📦 Aap ho chuka lein din ye.`)

              u.lastBox = now
              let hadiah = ['ramuan', 'key', 'fragmen'][Math.floor(Math.random() * 3)]
              u.inv.push(hadiah)
              saveRpg()
              reply(`🎁 Aap mila *${hadiah}* se Box Daily!`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdDailybox, 'dailybox')

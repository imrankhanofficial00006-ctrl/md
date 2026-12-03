// cr: Abdul MD
// ───────── loot ─────────
// Dipecah se plugins/rpg/Storage.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdLoot = rpgCmd(["loot"], async (A) => {
    const { initRpgUser, sender, pushname, m, reply, rpgDb, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              if (!m.quoted) return reply(`reply ke paigham Enemy jo Dead.`)
              let target = m.quoted.sender
              initRpgUser(target)

              let musuh = rpgDb[target]
              if (musuh.hp > 0) return reply(`🎯 Target abhi bhi Alive.`)

              if (musuh.inv.length === 0) return reply(`📭 Nahi maujood hai Item ke liye mein-loot.`)

              let ambil = musuh.inv.splice(0, 1)[0]
              rpgDb[sender].inv.push(ambil)
              saveRpg()
              reply(`💰 Aap kamyab fetch kar raha hai *${ambil}* se Enemy.`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdLoot, 'loot')

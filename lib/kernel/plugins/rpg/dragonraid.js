// cr: Abdul MD
// ───────── dragonraid ─────────
// Dipecah se plugins/rpg/tempur.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdDragonraid = rpgCmd(["dragonraid"], async (A) => {
    const { rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              global.dragonHp = global.dragonHp || 3000
              let dmg = 150 + Math.floor(Math.random() * 100)
              global.dragonHp -= dmg

              if (global.dragonHp <= 0) {
                global.dragonHp = 0
                for (let id in rpgDb) rpgDb[id].exp += 2000
                saveRpg()
                reply(`🐉 RAID Kamyab! Sab player +2000 EXP!`)
              } else {
                reply(`🐉 Aap Attack Dragon! DMG: ${dmg}, Remaining HP: ${global.dragonHp}`)
              }
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdDragonraid, 'dragonraid')

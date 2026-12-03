// cr: Abdul MD
// ───────── rpgtop ─────────
// Dipecah se plugins/rpg/Economy.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdRpgtop = rpgCmd(["rpgtop"], async (A) => {
    const { rpgDb, reply } = A
    switch (0) {
        default:
            {
              let list = Object.entries(rpgDb)
                .map(([id, u]) => ({ name: u.name, coin: u.coin }))
                .sort((a, b) => b.coin - a.coin)
                .slice(0, 10)
                .map((u, i) => `${i + 1}. ${u.name} - 💰 ${u.coin}`)
                .join('\n')

              reply(`🏆 *TOP 10 PLAYER TERKAYA*\n\n${list}`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdRpgtop, 'rpgtop')

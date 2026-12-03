// cr: Abdul MD
// ───────── season ─────────
// Dipecah se plugins/rpg/Adventure.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdSeason = rpgCmd(["season"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              const musim = ['semi', 'garam', 'gugur', 'salju']
              const active = musim[Math.floor(Math.random() * musim.length)]
              global.rpgSeason = active
              reply(`📆 Season waqt ye hai *${active.toUpperCase()}*.`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdSeason, 'season')

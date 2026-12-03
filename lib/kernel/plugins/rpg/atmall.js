// cr: Abdul MD
// ───────── atmall ─────────
// Dipecah se plugins/rpg/Economy.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdAtmall = rpgCmd(["atmall"], async (A) => {
    const { rpgDb, fmt, reply } = A
    switch (0) {
        default:
            {
              const ranking = Object.entries(rpgDb)
                .map(([id,u]) => ({ id, bank: (u&&u.bank)||0, name: (u&&u.name)||id.split('@')[0] }))
                .sort((a,b)=>b.bank-a.bank)
                .slice(0, 10)

              const teks = `🏦 *ATMALL LEADERBOARD*\n\n` +
                (ranking.length
                  ? ranking.map((u,i)=> `${i+1}. ${u.name} → ${fmt(u.bank)} coin`).join('\n')
                  : 'Abhi maujood nahi hai data.')

              return reply(teks)
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdAtmall, 'atmall')

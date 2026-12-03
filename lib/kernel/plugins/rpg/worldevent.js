// cr: Abdul MD
// ───────── worldevent ─────────
// Dipecah se plugins/rpg/Adventure.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdWorldevent = rpgCmd(["worldevent"], async (A) => {
    const { rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              let events = [
                '🌠 Hujan Meteor! Semua player +100 EXP!',
                '🌧️ Flood bada! Tamam bank player -20%',
                '🎁 Treasure Appeared! Use karein *hunt* abhi ke liye sakta item langka!'
              ]
              let event = events[Math.floor(Math.random() * events.length)]

              for (let id in rpgDb) {
                if (event.includes('+100 EXP')) rpgDb[id].exp += 100
                if (event.includes('-20%')) rpgDb[id].bank = Math.floor(rpgDb[id].bank * 0.8)
              }

              saveRpg()
              reply(`🌍 *WORLD EVENT OCCURRED!*\n\n${event}`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdWorldevent, 'worldevent')

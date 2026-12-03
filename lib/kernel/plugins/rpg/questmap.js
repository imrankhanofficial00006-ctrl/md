// cr: Abdul MD
// ───────── questmap ─────────
// Dipecah se plugins/rpg/Story.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdQuestmap = rpgCmd(["questmap"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              reply(`🗺️ *MAP QUEST WORLD RPG*

 1. 🌲 Forest Andhera — Kalahkan 3 Wolf
 2. 🏰 Castle Retak — Find karein Sword Warisan
 3. 🌋 Mountain Lava — Bertahan se Boss Api

 Type karein *quest [naam]* ke liye start kar raha hai (abhi nahi on System interaksinya)`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdQuestmap, 'questmap')

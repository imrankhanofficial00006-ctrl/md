// cr: Abdul MD
// ───────── narrator ─────────
// Dipecah se plugins/rpg/Story.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdNarrator = rpgCmd(["narrator"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              let teks = `🎙️ *Narator Berbisik...*\n\n“Langkahmu naya sirf started. World menantimu.”\n\nUse karein *storyquest* ke liye menjelajah kisahmu.`
              return reply(teks)
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdNarrator, 'narrator')

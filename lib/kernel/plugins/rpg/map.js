// cr: Abdul MD
// ───────── map ─────────
// Dipecah se plugins/rpg/Adventure.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdMap = rpgCmd(["map"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              let mapText = `
 🗺️ *WORLD RPG WHATSAPP*
 • 🌲 Forest Fog
 • ⛩️ Village Missing
 • 🏰 Castle Boodha
 • 🌋 Mountain Merapi
 Istemal karein: *travel Location*
 `
              reply(mapText)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdMap, 'map')

// cr: Abdul MD
// ───────── weather ─────────
// Dipecah se plugins/rpg/Adventure.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdWeather = rpgCmd(["weather"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              const cuaca = ['cerah', 'Rain', 'Storm', 'berkabut']
              const now = cuaca[Math.floor(Math.random() * cuaca.length)]
              global.rpgWeather = now
              reply(`🌦️ Weather din ye: *${now.toUpperCase()}*`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdWeather, 'weather')

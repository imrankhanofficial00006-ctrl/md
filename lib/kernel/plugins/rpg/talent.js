// cr: Abdul MD
// ───────── talent ─────────
// Dipecah se plugins/rpg/Character.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdTalent = rpgCmd(["talent"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let kelas = rpgDb[sender].class || 'abhi nahi select kar raha hai'
              let teks = {
                knight: '⚔️ Damage +10 waqt duel',
                mage: '🔮 Skill cooldown -10%',
                archer: '🏹 Critical +15%'
              }
              reply(`💡 *Talent Class ${kelas}:*\n${teks[kelas] || 'Abhi available nahi hai'}`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdTalent, 'talent')

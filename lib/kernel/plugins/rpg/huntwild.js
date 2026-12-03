// cr: Abdul MD
// ───────── huntwild ─────────
// Dipecah se plugins/rpg/bertahan.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdHuntwild = rpgCmd(["huntwild"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let hewan = ['rusa', 'Rabbit', 'beruang']
              let target = hewan[Math.floor(Math.random() * hewan.length)]
              rpgDb[sender].inv.push(`Meat ${target}`)
              saveRpg()
              reply(`🏹 Aap berburu aur hasil kar raha hai *Meat ${target}*`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdHuntwild, 'huntwild')

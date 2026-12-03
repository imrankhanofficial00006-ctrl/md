// cr: Abdul MD
// ───────── unequip ─────────
// Dipecah se plugins/rpg/Character.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdUnequip = rpgCmd(["unequip"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              let removed = []

              if (user.weapon) {
                user.inv.push(user.weapon)
                removed.push(`🗡️ ${user.weapon}`)
                user.weapon = ''
              }
              if (user.armor) {
                user.inv.push(user.armor)
                removed.push(`🛡️ ${user.armor}`)
                user.armor = ''
              }

              if (!removed.length) {
                reply(`Aap nahi ho raha use karta hai Weapon ya armor.`)
                break
              }

              saveRpg()
              reply(`🔧 Aap melepas:\n${removed.join('\n')}`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdUnequip, 'unequip')

// cr: Abdul MD
// ───────── reincarnate ─────────
// Dipecah se plugins/rpg/Character.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdReincarnate = rpgCmd(["reincarnate"], async (A) => {
    const { initRpgUser, sender, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender)
              let user = rpgDb[sender]
              if (user.level < 30) return reply(`🧘 Sirf jo ho chuka mencapai level 30 sakta hai bereinkarnasi.`)

              user.level = 1
              user.exp = 0
              user.gold = 0
              user.reincarnation = (user.reincarnation || 0) + 1
              user.passiveBonus = (user.passiveBonus || 0) + 5
              saveRpg()
              return reply(`🔁 Aap ho chuka bereinkarnasi!\nBonus permanen: +5% power har kali aap bereinkarnasi.`)
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdReincarnate, 'reincarnate')

// cr: Abdul MD
// ───────── trade ─────────
// Dipecah se plugins/rpg/Economy.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdTrade = rpgCmd(["trade"], async (A) => {
    const { initRpgUser, sender, pushname, m, reply, rpgDb, text, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              if (!m.quoted) {
                reply(`reply paigham target trade.\nFormat: *trade itemnamanya* ya *trade 500* (Coins)`)
                break
              }

              let targetId = m.quoted.sender
              initRpgUser(targetId)
              let user = rpgDb[sender]
              let target = rpgDb[targetId]

              if (!text) {
                reply(`Type karein item ya Amount Coins jo chahte hain aap bhejein.`)
                break
              }

              let jumlah = parseInt(text)
              if (!isNaN(jumlah)) {
                if (user.coin < jumlah) {
                  reply(`Uangmu nahi sirf!`)
                  break
                }
                user.coin -= jumlah
                target.coin += jumlah
                saveRpg()
                reply(`✅ Aap bhej raha ${jumlah} 💰 ke ${target.name}`)
              } else {
                let idx = user.inv.findIndex(i => i === text)
                if (idx === -1) {
                  reply(`Aap nahi ke paas hai item *${text}*`)
                  break
                }
                user.inv.splice(idx, 1)
                target.inv.push(text)
                saveRpg()
                reply(`🎁 Aap de raha hai *${text}* ke ${target.name}`)
              }

              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdTrade, 'trade')

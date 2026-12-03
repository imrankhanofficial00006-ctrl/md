// cr: Abdul MD
// ───────── equip ─────────
// Dipecah se plugins/rpg/Character.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdEquip = rpgCmd(["equip"], async (A) => {
    const { initRpgUser, sender, pushname, text, reply, rpgDb, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              if (!text) return reply('Type karein naam item jo chahte hain aap equip.')

              let user = rpgDb[sender]
              let index = user.inv.findIndex(item => String(item).toLowerCase() === text.toLowerCase())
              if (index === -1) return reply('Item nahi mila di inventory aap.')

              let item = String(user.inv[index])
              let tipe = /pedang|belati|busur|tombak|kapak|tongkat|sword|bow|dagger|axe|staff/i.test(item) ? 'weapon'
                : /armor|baju|perisai|zirah|helm|jubah|shield/i.test(item) ? 'armor' : null
              if (!tipe) return reply('Item ye nahi sakta hai di-equip.')

              user.inv.splice(index, 1)
              if (user[tipe]) user.inv.push(user[tipe]) // item purana wapis ke inventory
              user[tipe] = item
              saveRpg()
              reply(`✅ ${item} kamyab installed!`)
            }
            break
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdEquip, 'equip')

// cr: Abdul MD
// ───────── mailbox ─────────
// Dipecah se plugins/rpg/Storage.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdMailbox = rpgCmd(["mailbox"], async (A) => {
    const { initRpgUser, sender, pushname, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              global.mailbox ||= {}
              global.mailbox[sender] ||= []

              let mails = global.mailbox[sender]
              if (!mails.length) return reply(`📭 Box suratmu khali.`)

              let teks = `💌 *MAILBOX:*\n` + mails.map((m, i) => `${i + 1}. Se: ${m.from}\n📦: ${m.item}`).join('\n\n')
              reply(teks)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdMailbox, 'mailbox')

// cr: Abdul MD
// ───────── party ─────────
// Dipecah se plugins/rpg/Adventure.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdParty = rpgCmd(["party"], async (A) => {
    const { initRpgUser, sender, pushname, text, rpgDb, reply, m } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              global.partyList = global.partyList || {}

              if (!text) {
                let party = global.partyList[sender] || []
                let daftar = party.map((id, i) => `${i + 1}. ${rpgDb[id]?.name || 'Nahi known'}`).join('\n') || 'Abhi maujood nahi hai Member.'
                reply(`👥 *PARTY-MU:*\n${daftar}`)
                break
              }

              if (m.quoted) {
                let target = m.quoted.sender
                initRpgUser(target)
                global.partyList[sender] ||= []
                if (!global.partyList[sender].includes(target)) {
                  global.partyList[sender].push(target)
                  reply(`✅ ${rpgDb[target].name} ho chuka shamil kiya gaya ke party-mu.`)
                } else {
                  reply(`⚠️ Player ho chuka maujood hai di party.`)
                }
                break
              }

              reply(`reply ke player jo chahte hain aap invite ke party.`)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdParty, 'party')

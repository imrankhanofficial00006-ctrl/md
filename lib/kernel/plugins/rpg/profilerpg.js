// cr: Abdul MD
// ───────── profilerpg ─────────
// Dipecah se plugins/rpg/Economy.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdProfilerpg = rpgCmd(["profilerpg"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              
              let teks = `
 ╭───[ *🧍 PROFILE RPG* ]
 │ 🎖️ Naam : ${pushname}
            │ 🆔 ID       : ${sender.split('@')[0]}
            │ 🧪 Level    : ${user.level || 1}
 │ ⚔️ Class : ${user.class || 'Abhi nahi selected'}
            │ 🌀 Elemen   : ${user.element || 'Netral'}
            │ 🧠 Skill    : ${user.skill || 'Ke paas abhi nahi hai'}
            │ ✨ Talent   : ${user.talent || 'Abhi Active nahi hai'}
            │ 📦 Pasif    : ${user.passive || 'Abhi maujood nahi hai'}
            │ 💫 Buff     : ${user.buff || '-'}
            │ 🔥 Debuff   : ${user.debuff || '-'}

            │ 💰 Coin     : ${user.coin || 0}
            │ 🧾 EXP      : ${user.exp || 0}
            │ 🎁 Limit    : ${user.limit || 0}
            │ 🧤 Equip    : ${user.equip ? user.equip.join(', ') : 'Maujood nahi hai'}
 │ 🎒 Item : ${user.inv.length > 0 ? user.inv.join(', ') : 'Empty'}

 │ 📍 Location : ${user.location || 'City Start'}
            │ 🐴 Mount    : ${user.mount || 'Maujood nahi hai'}
            │ 🧿 Spirit   : ${user.spirit || 'Active nahi hai'}
            │ 🧬 Status   : ${user.death ? 'Dead' : 'Alive'}

            │ 🏆 Medal    : ${user.medal || 0}
            │ 📜 Prestige : ${user.prestige || 0}
            ╰───────────────`
              
              reply(teks)
              break
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdProfilerpg, 'profilerpg')

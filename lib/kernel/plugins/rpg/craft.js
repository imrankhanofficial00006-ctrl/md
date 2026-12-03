// cr: Abdul MD
// ───────── craft ─────────
// Installed se menu RPG Abdul MD (.craft). Use karta hai rpgDb jo tersambung Account mein user Abdul MD
// (coin = paise, bank = bank, exp = exp), toh datanya sama ke sath tamam feature RPG doosra.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'
import { invCount, invTake } from '../../lib/db/database.js'

const cmd = rpgCmd(["craft"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
    initRpgUser(sender, pushname)
    const u = rpgDb[sender]
    const bahan = ['tulang', 'kulit']
    const hasil = 'armor'

    if (!bahan.every(b => invCount(u, b) > 0)) return reply(`🧪 Ke liye bana raha *${hasil}*, aap zaroorat hai:\n- Bone\n- Leather`)
    for (const b of bahan) invTake(u, b, 1)
    u.inv.push(hasil)
    saveRpg()
    return reply(`🧪 Aap kamyab bana raha *${hasil}*!`)
}, { tags: 'rpg', desc: 'Craft armor (Bone + Leather)' })

// ek command = naam file
export default oneCommand(cmd, 'craft')

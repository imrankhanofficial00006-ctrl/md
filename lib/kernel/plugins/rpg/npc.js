// cr: Abdul MD
// ───────── npc ─────────
// Installed se menu RPG Abdul MD (.npc). Use karta hai rpgDb jo tersambung Account mein user Abdul MD
// (coin = paise, bank = bank, exp = exp), toh datanya sama ke sath tamam feature RPG doosra.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["npc"], async (A) => {
    const { text, reply, prefix } = A
    const npcList = {
        penjaga: '⚔️ Penjaga: World ye dangerous... save karein koinmu Bank mein!',
        penjual: `🛒 Seller: Main ke paas hai Potion langka, koshish karein *${prefix}shop*!`,
        tetua: `🧙 Tetua: Dengarkan story World ye ke zariye *${prefix}lore* aur kabar Latest ke zariye *${prefix}rumor*.`,
        pandai: `🔨 Clever Iron: Le jao Bone aur Leather, main ajari aap *${prefix}craft*.`,
        nelayan: `🎣 Fisherman: Fish din ye melimpah, koshish karein *${prefix}fish* phir *${prefix}cook supikan*.`
    }
    const key = String(text || '').trim().toLowerCase()
    if (!key || !npcList[key]) return reply(`NPC nahi mila. Koshish karein: ${Object.keys(npcList).join(', ')}`)
    return reply(npcList[key])
}, { tags: 'rpg', desc: 'Baat karein ke sath NPC' })

// ek command = naam file
export default oneCommand(cmd, 'npc')

// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn }) => {
    let user = global.kdb.data.users[m.sender]
    let e = global.krpg.emoticon
    let totalitem =
    user.potion +
    user.diamond +
    user.emerald +
    user.trash +
    user.common +
    user.uncommon +
    user.mythic +
    user.legendary

    let text = `
*${(global.namebot || 'BOT').toUpperCase()} RPG INVENTORY* ❀

━━━━━━━━━━━━━━
${e('health')} *Health* : ${user.health}
${e('Stamina')} *Stamina* : ${user.stamina}
${e('exp')} *Exp* : ${user.exp}

${e('money')} *Paise* : ${user.money}
${e('bank')} *Bank* : ${user.bank}

━━━━━━━━━━━━━━
📦 *ITEM STORAGE*

${e('potion')} Potion : ${user.potion}
${e('diamond')} Diamond : ${user.diamond}
${e('emerald')} Emerald : ${user.emerald}
${e('trash')} Trash : ${user.trash}

${e('common')} Common Crate : ${user.common}
${e('uncommon')} Uncommon Crate : ${user.uncommon}
${e('mythic')} Mythic Crate : ${user.mythic}
${e('legendary')} Legendary Crate : ${user.legendary}

━━━━━━━━━━━━━━
⚒️ *TOOLS*

${e('sword')} Sword : ${user.sword}
${e('pickaxe')} Pickaxe : ${user.pickaxe}
${e('fishingrod')} Fishing Rod : ${user.fishingrod}
${e('armor')} Armor : ${user.armor}

━━━━━━━━━━━━━━
🐾 *CAGE*

🐃 Banteng : ${user.banteng}
🐅 Tiger : ${user.harimau}
🐘 Elephant : ${user.gajah}
🐐 Goat : ${user.kambing}
🐼 Panda : ${user.panda}
🐊 Crocodile : ${user.buaya}
🐃 Buffalo : ${user.kerbau}
🐄 Cow : ${user.sapi}
🐒 Monkey : ${user.monyet}
🐗 Pig Forest : ${user.babihutan}
🐖 Pig : ${user.babi}
🐓 Chicken : ${user.ayam}

━━━━━━━━━━━━━━
🐟 *FISH*

🐟 Fish : ${user.ikan}
🐟 Lele : ${user.lele}
🐟 Nila : ${user.nila}
🐟 Bawal : ${user.bawal}
🦐 Shrimp : ${user.udang}
🐋 Whale : ${user.paus}
🦀 Crab : ${user.kepiting}

━━━━━━━━━━━━━━
🍖 *FOOD*

🍗 Chicken Grilled : ${user.ayambakar}
🍗 Fried Chicken : ${user.ayamgoreng}
🍲 Opor Chicken : ${user.oporayam}
🍲 Gulai Chicken : ${user.gulaiayam}
🥩 Rendang : ${user.rendang}
🥩 Steak : ${user.steak}
🍖 Pig Roasted : ${user.babipanggang}

━━━━━━━━━━━━━━
📊 *Total Item* : ${totalitem}

✦ ${global.namebot || 'Bot'} RPG System
`.trim()

    await conn.sendMessage(m.chat, {
        text: text
    }, { quoted: m })
}

handler.help = ['rpg-inventory']
handler.tags = ['rpg']
handler.command = ['rpg-inventory']
handler.group = true

export default adapt(handler, { category: 'rpg' })

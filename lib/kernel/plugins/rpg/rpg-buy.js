// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
import { diskonItem, hargaDiskon } from '../../lib/engine/features.js'
let handler = async (m, { conn, args }) => {
  let user = global.kdb.data.users[m.sender]
  let e = global.krpg.emoticon

  let item = (args[0] || '').toLowerCase()
  let jumlah = Math.max(1, parseInt(args[1]) || 1)

  let shop = {
    potion: 5000,
    sword: 15000,
    pickaxe: 10000,
    fishingrod: 12000,
    armor: 20000,
    bait: 1000,
    fertilizer: 2500,
    limit: 25000,

    common: 10000,
    uncommon: 25000,
    mythic: 75000,
    legendary: 200000
  }

  if (!(item in shop))
    return conn.sendMessage(m.chat, {
      text: `
*${(global.namebot || 'BOT').toUpperCase()} RPG SHOP* ❀

${e('potion')} Potion : 5000
${e('sword')} Sword : 15000
${e('pickaxe')} Pickaxe : 10000
${e('fishingrod')} Fishing Rod : 12000
${e('armor')} Armor : 20000

🪱 Bait : 1000
🌱 Fertilizer : 2500
🎫 Limit : 25000

📦 Common : 10000
📦 Uncommon : 25000
🎁 Mythic : 75000
🗃️ Legendary : 200000

Istemal karein:
.khareedein nama_item Amount

Misaal:
.khareedein potion 2
.khareedein common 5
.khareedein mythic 1
`.trim()
    }, { quoted: m })

  // Discount se shop event (config.js -> global.feature.eventShop)
  let diskon = diskonItem(item)
  let total = hargaDiskon(shop[item], item) * jumlah

  if (user.money < total)
    return m.reply(`${e('money')} Paise aap nahi sirf!`)

  user.money -= total

  switch (item) {
    case 'limit':
      user.limit = (user.limit || 0) + jumlah
      break

    case 'common':
    case 'uncommon':
    case 'mythic':
    case 'legendary':
      user[item] = (user[item] || 0) + jumlah
      break

    default:
      user[item] = (user[item] || 0) + jumlah
  }

  await conn.sendMessage(m.chat, {
    text: `
❀ *PURCHASE Kamyab* ❀

📦 Item : ${item}
🔢 Amount : ${jumlah}
💰 Total : ${total}${diskon ? `\n🏷️ Discount event : ${diskon}%` : ''}

${e('money')} Remaining Paise : ${user.money}
`.trim()
  }, { quoted: m })
}

handler.help = ['rpg-buy']
handler.tags = ['rpg']
handler.command = ['rpg-buy']
handler.group = true

export default adapt(handler, { category: 'rpg' })

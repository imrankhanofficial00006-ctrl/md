// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
import { activeEvents } from '../../lib/engine/features.js'
let handler = async (m, { conn }) => {
  let e = global.krpg.emoticon
  let text = `
*${(global.namebot || 'BOT').toUpperCase()} RPG SHOP* ❀

━━━━━━━━━━━━━━
🛒 *ITEM SHOP*

${e('potion')} Potion : 5000
${e('sword')} Sword : 15000
${e('pickaxe')} Pickaxe : 10000
${e('fishingrod')} Fishing Rod : 12000
${e('armor')} Armor : 20000

🪱 Bait : 1000
🌱 Fertilizer : 2500

━━━━━━━━━━━━━━
🎁 *CRATE SHOP*

📦 Common Crate : 10000
📦 Uncommon Crate : 25000
🎁 Mythic Crate : 75000
🗃️ Legendary Crate : 200000

━━━━━━━━━━━━━━
📌 *Method Buying*

.khareedein nama_item Amount

Misaal:
.khareedein potion
.khareedein potion 5
.khareedein sword
.khareedein common 3
.khareedein mythic 2

━━━━━━━━━━━━━━
💡 *List Naam Item*

• potion
• sword
• pickaxe
• fishingrod
• armor
• bait
• fertilizer
• common
• uncommon
• mythic
• legendary

━━━━━━━━━━━━━━
✦ ${global.namebot || 'Bot'} RPG System
`.trim()

  let promo = activeEvents()
  if (promo.length) text += '\n\n🎉 *EVENT ACTIVE*\n' + promo.map(ev => `• ${ev.nama}${ev.diskon ? ` — Discount ${ev.diskon}%` : ''}${ev.barang ? ' (+ Item spesial)' : ''}`).join('\n') + '\nDekhein: .eventshop'

  await conn.sendMessage(m.chat, {
    text
  }, { quoted: m })
}

handler.help = ['rpg-shop']
handler.tags = ['rpg']
handler.command = ['rpg-shop']
handler.group = true

export default adapt(handler, { category: 'rpg' })

// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn }) => {
  let user = global.kdb.data.users[m.sender]

  if (user.atm) {
    return conn.reply(
      m.chat,
      'Aap pehle hi rakhta hai ATM.',
      m
    )
  }

  const harga = 50000

  if (user.money < harga) {
    return conn.reply(
      m.chat,
      `Paise aap kam.\n\n💰 Qeemat ATM: ${harga}`,
      m
    )
  }

  user.money -= harga
  user.atm = true
  user.bank = 0
  user.fullatm = 1000

  conn.reply(
    m.chat,
    `
*${(global.namebot || 'BOT').toUpperCase()} ATM PURCHASE* ❀

╭──〔 ATM Kamyab BOUGHT 〕──╮
│ 💳 ATM : On
│ 💰 Qeemat : ${harga}
│ 🏦 Capacity : 1000
╰────────────────────╯
`.trim(),
    m
  )
}

handler.help = ['rpg-buyatm']
handler.tags = ['rpg']
handler.command = ['rpg-buyatm']

export default adapt(handler, { category: 'rpg' })

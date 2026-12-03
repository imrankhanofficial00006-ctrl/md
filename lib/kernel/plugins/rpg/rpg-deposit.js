// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, args }) => {
  let user = global.kdb.data.users[m.sender]

  if (!user.atm) {
    return conn.reply(m.chat, '💳 Aapne abhi nahi rakhta hai ATM.', m)
  }

  let count = Math.floor(Number(args[0]))

  if (!count || count < 1) {
    return conn.reply(
      m.chat,
      'Example:\n.deposit 5000',
      m
    )
  }

  if (user.money < count) {
    return conn.reply(
      m.chat,
      '💸 Money Aap nahi sirf.',
      m
    )
  }

  if ((user.bank + count) > user.fullatm) {
    return conn.reply(
      m.chat,
      `🏦 Bank bhara hua!\n\nLimit ATM: ${user.fullatm}`,
      m
    )
  }

  user.money -= count
  user.bank += count

  conn.reply(
    m.chat,
    `
*${(global.namebot || 'BOT').toUpperCase()} DEPOSIT* ❀

╭──〔 DEPOSIT Kamyab 〕──╮
│ 💰 Deposit : ${count}
│ 🏦 Balance : ${user.bank}
╰──────────────────╯
`.trim(),
    m
  )
}

handler.help = ['rpg-deposit']
handler.tags = ['rpg']
handler.command = ['rpg-deposit']

export default adapt(handler, { category: 'rpg' })

// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn }) => {
  let user = global.kdb.data.users[m.sender]
  let e = global.krpg.emoticon

  let who = m.mentionedJid[0] || m.quoted?.sender || m.sender
  let tag = '@' + who.split('@')[0]

  if (!user.atm) {
    return conn.reply(
      m.chat,
      `💳 Aap abhi nahi rakhta hai ATM\nUse karein *.buyatm* ke liye buying ATM.`,
      global.kfstatus
    )
  }

  let text = `
*${(global.namebot || 'BOT').toUpperCase()} ATM INFO* ❀

╭──〔 ATM STATUS 〕──╮
│ 👤 Naam : ${tag}
│
│ 💳 ATM   : ✔️ On
│ ${e('bank')} Bank Limit : ${user.fullatm || 1000}
│ ${e('money')} Paise : ${user.money}
│ ${e('bank')} Bank  : ${user.bank}
╰────────────────╯
`.trim()

  conn.sendMessage(
    m.chat,
    {
      text,
      mentions: [who]
    },
    { quoted: global.kfstatus }
  )
}

handler.help = ['rpg-atm']
handler.tags = ['rpg']
handler.command = ['rpg-atm']
handler.group = true

export default adapt(handler, { category: 'rpg' })

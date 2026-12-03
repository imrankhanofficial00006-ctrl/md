// cr: Abdul MD
import { adapt, funStore, linkCouple, say, tag } from '../../lib/engine/plugins.js'

let handler = async (m, { conn, text, usedPrefix, command }) => {
  let user1 = null
  let user2 = null

  // Mention 2 shakhs
  if (m.mentionedJid.length >= 2) {
    user1 = m.mentionedJid[0]
    user2 = m.mentionedJid[1]
  }

  // Reply + number
  else if (m.quoted && text) {
    const nomor = text.replace(/[^0-9]/g, '')
    if (!nomor)
      return m.reply(`Misaal:\n${usedPrefix + command} @user1 @user2\n${usedPrefix + command} 628xxxx 628xxxx`)
    user1 = m.quoted.sender
    user2 = nomor + '@s.whatsapp.net'
  }

  // Dua number
  else if (text) {
    const nomor = text.split(/\s+/).map(v => v.replace(/[^0-9]/g, '')).filter(Boolean)
    if (nomor.length >= 2) {
      user1 = nomor[0] + '@s.whatsapp.net'
      user2 = nomor[1] + '@s.whatsapp.net'
    }
  }

  if (!user1 || !user2) {
    return m.reply(
`Istemal ki misaal:

${usedPrefix + command} @user1 @user2

${usedPrefix + command} 6281234567890 6289876543210

Ya reply ghalat ek user:

${usedPrefix + command} 628xxxxxxxxxx`
    )
  }

  if (user1 === user2) return m.reply('❌ Nahi sakta hai memasangkan user jo sama.')
  if (user1 === conn.user.jid || user2 === conn.user.jid)
    return m.reply('❌ Bot nahi sakta hai banaya gaya Partner.')

  // System terpadu: sama ke sath .tembak/.terima, connection purana (beserta tabungan) automatic completed
  const fun = funStore()
  linkCouple(fun, user1, user2)
  global.kdb.fun = fun

  say(conn, m,
`*Kamyab DIPASANGKAN*

${tag(user1)} ❤️ ${tag(user2)}

Wo abhi Official ban gaya Partner.`,
    [user1, user2])
}

handler.help = ['addpasangan']
handler.tags = ['relationship']
handler.command = /^addpasangan$/i
handler.owner = true

export default adapt(handler, { category: 'relationship' })

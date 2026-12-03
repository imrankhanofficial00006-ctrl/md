// cr: Abdul MD
import { adapt, funStore, endCouple, numsForJid, say, tag, fmt } from '../../lib/engine/plugins.js'

let handler = async (m, { conn, text, usedPrefix, command }) => {
  let target = null

  if (m.mentionedJid.length) target = m.mentionedJid[0]
  else if (m.quoted) target = m.quoted.sender
  else if (text) {
    const nomor = text.replace(/[^0-9]/g, '')
    if (nomor) target = nomor + '@s.whatsapp.net'
  }

  if (!target) {
    return m.reply(
`Istemal ki misaal:

${usedPrefix + command} @user

${usedPrefix + command} 6281234567890

Ya reply target:

${usedPrefix + command}`
    )
  }

  const fun = funStore()
  const num = numsForJid(fun, target).find(n => fun.pacar[n])
  if (!num) return m.reply('❌ User wo nahi rakhta hai Partner.')

  const res = endCouple(fun, num)
  global.kdb.fun = fun

  say(conn, m,
`💔 *PARTNER Kamyab DIPUTUSKAN*

${tag(target)} 💔 ${tag(res.entry.with)}

Connection wo ho chuka diputuskan ki taraf se Owner.${res.refund ? `\n💰 Tabungan saath ${fmt(res.refund)} dibagi dua.` : ''}`,
    [target, res.entry.with])
}

handler.help = ['putuspasangan']
handler.tags = ['owner']
handler.command = ['putuspasangan']
handler.owner = true

export default adapt(handler, { category: 'relationship' })

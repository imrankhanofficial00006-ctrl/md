// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, conn, text, usedPrefix, command }) => {
    const client = conn || sock
    const input = (text || '').trim()

    const quoted = m.quoted || m
    const mime = quoted.mimetype || m.mimetype || ''
    const isImage = /image/i.test(mime)

    if (!isImage) {
      return m.reply(`Photo bhejein ke sath caption ya reply karein (reply) Photo ke sath:\n${usedPrefix}${command} <link_saluran_atau_id_saluran>`)
    }

    if (!input) {
      return m.reply(`Meherbani kar ke daalein link ya ID Channel!\nMisaal:\n${usedPrefix}${command} https://whatsapp.com/channel/xxxxxxxxxxxx\natau\n${usedPrefix}${command} 120363xxxxxxxx@newsletter`)
    }

    let channelJid = ''

    if (input.endsWith('@newsletter')) {
      channelJid = input
    } else {
      const match = input.match(/(?:whatsapp\.com\/channel\/)?([0-9A-Za-z]{20,28})/)
      if (!match || !match[1]) {
        return m.reply('Link ya ID Channel ghalat hai.')
      }
      const inviteCode = match[1]
      try {
        const metadata = await client.newsletterMetadata('invite', inviteCode)
        channelJid = metadata?.id || ''
      } catch (e) {
        return m.reply(`Nakaam talash kar raha Channel se link: ${e.message || e}`)
      }
    }

    if (!channelJid) {
      return m.reply('Nakaam hasil kar raha hai ID Channel.')
    }

    let buffer
    try {
      buffer = typeof quoted.download === 'function' ? await quoted.download() : await m.download()
    } catch (e) {
      return m.reply(`Download karne mein nakami hui tasveer: ${e.message || e}`)
    }

    if (!buffer || !Buffer.isBuffer(buffer)) {
      return m.reply('Buffer tasveer ghalat hai.')
    }

    try {
      await client.newsletterUpdatePicture(channelJid, buffer)
      return m.reply(`✓ Kamyab updating Profile Photo Channel:\n\`${channelJid}\``)
    } catch (e) {
      return m.reply(`Nakaam updating Profile Photo Channel:\n${e.message || e}\n\n_Pastikan Account bot hai Admin/Owner se Channel wo._`)
    }
  }

  handler.command = ['setppch']
  handler.owner = true
  handler.premium = false
  handler.group = false
  handler.private = false
  handler.admin = false
  handler.botadmin = false
  handler.noJadiBot = false
  return handler
}

rbRegister("owner/setppch", feature)

let handler = (m, ctx) => rbRun("owner/setppch", m, ctx)

handler.command = ['setppch']
handler.tags = ['owner']
handler.owner = true

export default handler

// cr: Abdul MD
// ───────── toimg ─────────
// Dipecah se plugins/sticker/sticker.js (pehle digabung ke sath feature doosra mein ek file)

import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'
import sharp from 'sharp'

const _toimg = (() => {
let handler = async (m, { conn, usedPrefix, command }) => {
  if (!m.quoted) {
    return m.reply(`Reply sticker ke sath command *${usedPrefix + command}*`)
  }

  let q = m.quoted
  let mime = q.mimetype || ''

  if (!/image\/webp/.test(mime)) {
    return m.reply('Wo nahi hai sticker')
  }

  try {
    let media = await q.download()

    let img = await sharp(media)
      .png({ quality: 100 })
      .toBuffer()

    await conn.sendFile(
      m.chat,
      img,
      'image.png',
      null,
      m
    )
  } catch (e) {
    console.error(e)
    m.reply('Nakaam convert sticker ke image')
  }
}

handler.help = ['toimg']
handler.tags = ['sticker']
handler.command = ['toimg']
handler.register = true
handler.limit = true

const __plugin = wrapClassic(handler)

  return __plugin
})()

_toimg.tags = ['sticker']   // category menu (pehle se mergePlugins)

// ek command = naam file
export default oneCommand(_toimg, 'toimg')

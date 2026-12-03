// cr: Abdul MD
const { getMedia } = require('../../lib/utils')
const kit = require('../../lib/stickerkit')

module.exports = {
  name: 'sticker',
  command: ['s', 'sticker', 'sgif'],
  category: 'sticker',
  desc: 'Banayein Sticker se tasveer / video / GIF / Sticker (reply ya bhejein ke sath caption). Sakta hai: .s pack|author, .s crop',
  usage: '.s [crop] [pack|author]',
  run: async ({ sock, msg, from, text, config, prefix, reply, react }) => {
    const media = await getMedia(sock, msg, ['imageMessage', 'videoMessage', 'stickerMessage', 'documentMessage'])
    if (!media) return reply(`Reply tasveer/video/GIF ya bhejein media ke sath caption *${prefix}s*\nOption: *${prefix}s crop* (cut square), *${prefix}s pack|author*`)

    const info = media.info || {}
    const mime = String(info.mimetype || '')
    if (media.type === 'documentMessage' && !/^(image|video)\//.test(mime)) return reply('Document ye nahi hai tasveer/video.')
    const kind = media.type === 'stickerMessage' ? 'webp' : (media.type === 'videoMessage' || /^video\//.test(mime) || /gif/.test(mime)) ? 'video' : 'image'
    if (kind === 'video' && Number(info.seconds || 0) > 20) return reply('Video bohot lamba hai, Max 20 second (jo istemal hota hai 6 second pehla).')

    let t = String(text || '').trim()
    const crop = /^crop\b/i.test(t)
    if (crop) t = t.replace(/^crop\b\s*/i, '')
    const [p, ...a] = t.split('|')
    const packname = (p || '').trim() || config.stickerPack
    const author = a.join('|').trim() || config.stickerAuthor

    react && react('⏳')
    try {
      const webp = await kit.make(media.buffer, kind, { packname, author, crop })
      await sock.sendMessage(from, { sticker: webp }, { quoted: msg })
      react && react('✅')
    } catch (e) {
      console.log('[STIKER]', e.message)
      react && react('❌')
      return reply(e.message === 'nff' ? 'ffmpeg abhi nahi Installed server par (sudo apt install ffmpeg).' : `Nakaam banayein Sticker: ${e.message}`)
    }
  }
}

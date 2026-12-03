// cr: Abdul MD
const { getMedia } = require('../../lib/utils')

const EFFECTS = {
  grayscale: (s) => s.grayscale(),
  blur: (s) => s.blur(12),
  invert: (s) => s.negate({ alpha: false }),
  sepia: (s) => s.modulate({ saturation: 0.4 }).tint({ r: 112, g: 66, b: 20 }),
  sharpen: (s) => s.sharpen({ sigma: 2 }),
  terang: (s) => s.modulate({ brightness: 1.3 }),
  gelap: (s) => s.modulate({ brightness: 0.7 }),
  vivid: (s) => s.modulate({ saturation: 1.8 }),
  flip: (s) => s.flip(),
  mirror: (s) => s.flop(),
  rotate: (s) => s.rotate(90)
}
const ALIAS = { bw: 'grayscale', hitamputih: 'grayscale', negatif: 'invert', negative: 'invert', bright: 'roshan', dark: 'andhera', cermin: 'mirror' }
const MAX_BYTES = 12 * 1024 * 1024

module.exports = {
  name: 'filter',
  command: ['filter', 'efek', 'edit'],
  category: 'tools',
  desc: 'Effect tasveer: grayscale, blur, invert, sepia, pixel, wagera (reply tasveer)',
  usage: '<efek>',
  run: async ({ sock, msg, from, args, prefix, reply }) => {
    let effect = (args[0] || '').toLowerCase()
    effect = ALIAS[effect] || effect
    const names = [...Object.keys(EFFECTS), 'pixel']
    if (!names.includes(effect)) {
      return reply(`Reply/bhejein tasveer ke sath caption ${prefix}filter <efek>\n\nEffect Available:\n${names.map((n) => `• ${n}`).join('\n')}`)
    }

    const media = await getMedia(sock, msg, ['imageMessage', 'stickerMessage'])
    if (!media) return reply('Bhejein ya reply karein ek tasveer/Sticker.')
    if (media.buffer.length > MAX_BYTES) return reply('Size tasveer bohot bada hai (Max 12 MB).')

    let out
    try {
      const sharp = require('sharp')
      const base = sharp(media.buffer, { failOn: 'none' }).rotate()
      if (effect === 'pixel') {
        const meta = await base.metadata()
        const small = await base.clone().resize(Math.max(8, Math.round(meta.width / 24)), null, { kernel: 'nearest' }).toBuffer()
        out = await sharp(small).resize(meta.width, meta.height, { kernel: 'nearest' }).png().toBuffer()
      } else {
        out = await EFFECTS[effect](base).png().toBuffer()
      }
    } catch (err) {
      console.log('[FILTER] nakaam:', err.message)
      return reply('Process karne mein nakami hui tasveer. Make sure karein file berupa tasveer jo valid.')
    }
    await sock.sendMessage(from, { image: out, caption: `Efek: ${effect}` }, { quoted: msg })
  }
}

// cr: Abdul MD
// .bratvid — Sticker brat ANIMATION (text appeared Word ke liye Word). Dirender local (canvas + ffmpeg); API external sirf Reserve.
// Gabungan: bratvid, bratgif, bratanim, bratsticker, bratvideo, bratvid2, bratvidv2, bratvid3, teksvid, teksvid2 wagera.
// Option: [White|Black|Green] [blur0-3] <text>  (ya reply paigham)
const axios = require('axios')
const brat = require('../../lib/brat')
const kit = require('../../lib/stickerkit')
const ffm = require('../../lib/ffm')

const MAX_TEXT = 60

// mp4 -> WEBP Animation 512x512 (baghair bana raha latar White toh transparan) phir dikecilkan agar > ~900KB
async function mp4ToWebp(buf) {
  const enc = (q, fps) => ffm.run(buf, 'webp', (i, o) => ['-i', i, '-vcodec', 'libwebp', '-vf', `fps=${fps},scale=512:512:flags=lanczos`, '-loop', '0', '-preset', 'default', '-an', '-vsync', '0', '-t', '6', '-q:v', String(q), o], 120000)
  let out = await enc(55, 15)
  if (out.length > 900 * 1024) out = await enc(35, 12)
  if (out.length > 900 * 1024) out = await enc(22, 10)
  return out
}

module.exports = {
  name: 'bratvid',
  command: ['bratvid', 'bratgif', 'bratanim', 'bratsticker', 'bratvideo', 'bratvid2', 'bratvidv2', 'bratvid3', 'bratv3', 'sbratvid3', 'sbrat3', 'teksvid', 'teksvideo', 'teksvid2', 'teksv2'],
  category: 'sticker',
  emoji: '🎬',
  desc: 'Sticker Animation brat (text appeared Word ke liye Word)',
  usage: '[White|Black|Green] [blur0-3] <text>',
  run: async ({ sock, msg, from, args, config, prefix, command, reply, react }) => {
    const opt = brat.parseOptions(args, msg)
    const text = opt.text
    if (!text) return reply(`Text likheinnya (ya reply paigham).\nMisaal: ${prefix}${command} jo ye bacha accha`)
    if (text.length > MAX_TEXT) return reply(`Text bohot lamba hai ke liye Sticker Animation. Max ${MAX_TEXT} karakter.`)

    react && react('⏳')
    let webp
    try {
      if (!brat.hasFfmpeg()) throw new Error('nff')
      const res = await brat.enqueue(() => brat.renderVideo({ text, theme: opt.theme || 'white', blur: opt.blur }))
      if (res.error) throw new Error(res.error)
      webp = await mp4ToWebp(res.value)
    } catch (err) {
      console.log('[BRATVID] render local nakaam:', err.message)
      // Reserve: API external (sirf istemal hota hai agar render local nakaam)
      try {
        const { data } = await axios.get(`https://brat.siputzx.my.id/gif?text=${encodeURIComponent(text)}`, { responseType: 'arraybuffer', timeout: 30000 })
        webp = await kit.videoToWebp(Buffer.from(data))
      } catch (e2) {
        react && react('❌')
        return reply(err.message === 'nff' ? 'ffmpeg abhi nahi Installed server par bot. Owner zaroorat menginstalnya pehle.' : 'Failed! Create nahi ho saka Sticker Animation. Thori der baad dobara try karein.')
      }
    }
    try {
      const stamped = await kit.stamp(webp, config.stickerPack, config.stickerAuthor)
      await sock.sendMessage(from, { sticker: stamped }, { quoted: msg })
      react && react('✅')
    } catch (err) {
      console.log('[BRATVID] bhejein nakaam:', err)
      react && react('❌')
      await reply('Nakaam bhej raha Sticker Animation. Baad mein dobara koshish karein.')
    }
  }
}

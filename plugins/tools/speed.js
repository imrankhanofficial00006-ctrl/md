// cr: Abdul MD
const { getMedia } = require('../../lib/utils')
const ffm = require('../../lib/ffm')

module.exports = {
  name: 'speed',
  command: ['speed', 'kecepatan', 'slowmo'],
  category: 'tools',
  desc: 'Tabdeel karein Speed video 0.5x - 3x (reply video)',
  usage: '<0.5-3>',
  run: async ({ sock, msg, from, args, command, prefix, reply }) => {
    const x = Number(String(args[0] || (command === 'slowmo' ? '0.5' : '')).replace(',', '.'))
    if (!(x >= 0.5 && x <= 3)) return reply(`Reply video ke sath caption ${prefix}speed 2 (0.5 = ahista, 2 = tez, Max 3)`)
    const media = await getMedia(sock, msg, ['videoMessage'])
    if (!media) return reply('Bhejein ya reply karein ek video.')
    if (media.buffer.length > 30 * 1024 * 1024) return reply('Video bohot bada hai (Max 30 MB).')
    try {
      // audio: atempo sirf supporting 0.5-2 per filter, toh dirangkai agar zaroorat hai
      const atempo = x > 2 ? `atempo=2,atempo=${(x / 2).toFixed(3)}` : `atempo=${x}`
      const out = await ffm.run(media.buffer, 'mp4', (i, o) => ['-i', i, '-filter_complex', `[0:v]setpts=${(1 / x).toFixed(4)}*PTS[v];[0:a]${atempo}[a]`, '-map', '[v]', '-map', '[a]', '-pix_fmt', 'yuv420p', o], 150000).catch(() =>
        ffm.run(media.buffer, 'mp4', (i, o) => ['-i', i, '-vf', `setpts=${(1 / x).toFixed(4)}*PTS`, '-an', '-pix_fmt', 'yuv420p', o], 150000)
      )
      await sock.sendMessage(from, { video: out, mimetype: 'video/mp4', caption: `Speed ${x}x` }, { quoted: msg })
    } catch (e) {
      await reply(ffm.explain(e))
    }
  }
}

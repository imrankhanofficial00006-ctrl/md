// cr: Abdul MD
// .play — Fast YouTube Song Search & MP3 Player (Multi-API + mediadl fallback)
'use strict'
const yt = require('../../lib/youtube')
const { fetchAndSend } = require('../../lib/mediadl')

function formatViews(n) {
  if (!n) return '0'
  const num = Number(String(n).replace(/[^0-9]/g, ''))
  if (!num) return String(n)
  if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M'
  if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K'
  return String(num)
}

module.exports = {
  name: 'play',
  command: ['play', 'playaudio', 'putar'],
  category: 'downloader',
  emoji: '🎵',
  desc: 'YouTube se koi bhi gaana search kar ke MP3 audio play karein',
  usage: '<song name ya youtube link>',
  energi: 1,
  selfReact: true,
  run: async ({ sock, msg, from, text, prefix, reply }) => {
    const query = String(text || '').trim()
    if (!query) return reply(`🎵 *PLAY MUSIC*\n\nMisaal: *${prefix || '.'}play pasoori*`)

    const react = (emoji) => sock.sendMessage(from, { react: { text: emoji, key: msg.key } }).catch(() => {})
    await react('⏳')

    try {
      const [video] = await yt.search(query, 1)
      if (!video) throw new Error('Koi gaana nahi mila.')

      const caption = [
        '╭───「 🎵 *NOW PLAYING* 」───╮',
        `│ 📌 *Title*    : ${video.title}`,
        `│ 👤 *Channel*  : ${video.channel || '-'}`,
        `│ ⏱️ *Duration* : ${video.duration || '-'}`,
        `│ 👀 *Views*    : ${formatViews(video.views)}`,
        `│ 🔗 *Link*     : ${video.url}`,
        '╰────────────────────────────╯',
        '_⏳ Audio download ho raha hai..._'
      ].join('\n')

      try {
        if (video.thumb) {
          await sock.sendMessage(from, { image: { url: video.thumb }, caption }, { quoted: msg })
        } else {
          await reply(caption)
        }
      } catch {}

      await fetchAndSend(sock, from, msg, video.url, { audio: true, max: 1 })
      await react('✅')
    } catch (err) {
      await react('❌')
      return reply(`❌ *PLAY AUDIO FAIL*\n\nFace: ${err.message}`)
    }
  }
}

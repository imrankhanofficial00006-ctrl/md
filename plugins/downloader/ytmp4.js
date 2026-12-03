// cr: Abdul MD
// .ytmp4 / .ytv — YouTube Video Downloader (Multi-API + mediadl fallback)
'use strict'
const yt = require('../../lib/youtube')
const { getUrl, hostIs } = require('../../lib/downloader')
const { fetchAndSend } = require('../../lib/mediadl')

module.exports = {
  name: 'ytmp4',
  command: ['ytmp4', 'ytv', 'ytvideo'],
  category: 'downloader',
  emoji: '🎬',
  desc: 'YouTube video download karein (link ya naam)',
  usage: '<youtube link / title>',
  run: async ({ sock, msg, from, text, prefix, command, react, reply }) => {
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage
    const qtext = quoted?.conversation || quoted?.extendedTextMessage?.text || ''
    const input = String(text || qtext || '').trim()
    if (!input) {
      return reply(`🎬 *YOUTUBE VIDEO*\n\nMisaal:\n• ${prefix}${command} https://youtu.be/xxxx\n• ${prefix}${command} pasoori`)
    }
    react?.('⏳')
    try {
      let url = getUrl([input])
      let info = null
      if (url && hostIs(url, ['youtube.com', 'youtu.be'])) {
        url = yt.normalizeUrl(url)
        try { info = (await yt.search(url, 1))[0] } catch {}
      } else {
        info = (await yt.search(input, 1))[0]
        url = info.url
      }
      const caption = info ? `🎬 *${info.title}*\n👤 ${info.channel} • ⏱️ ${info.duration}\n🔗 ${url}` : `🎬 *YouTube Video*\n🔗 ${url}`
      await fetchAndSend(sock, from, msg, url, { audio: false, max: 1, caption })
      react?.('✅')
    } catch (err) {
      react?.('❌')
      return reply(`❌ YouTube video download fail: ${err.message}`)
    }
  }
}

// cr: Abdul MD
// .ytmp3 / .yta — YouTube Audio Downloader (Multi-API + mediadl fallback)
'use strict'
const yt = require('../../lib/youtube')
const { getUrl, hostIs } = require('../../lib/downloader')
const { fetchAndSend } = require('../../lib/mediadl')

module.exports = {
  name: 'ytmp3',
  command: ['ytmp3', 'yta', 'ytaudio'],
  category: 'downloader',
  emoji: '🎵',
  desc: 'YouTube audio/MP3 download karein (link ya gaane ka naam)',
  usage: '<youtube link / song title>',
  run: async ({ sock, msg, from, text, prefix, command, react, reply }) => {
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage
    const qtext = quoted?.conversation || quoted?.extendedTextMessage?.text || ''
    const input = String(text || qtext || '').trim()
    if (!input) {
      return reply(`🎵 *YOUTUBE AUDIO*\n\nMisaal:\n• ${prefix}${command} https://youtu.be/xxxx\n• ${prefix}${command} pasoori`)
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
      await fetchAndSend(sock, from, msg, url, { audio: true, max: 1 })
      react?.('✅')
    } catch (err) {
      react?.('❌')
      return reply(`❌ YouTube audio download fail: ${err.message}`)
    }
  }
}

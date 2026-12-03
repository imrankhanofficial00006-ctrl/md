// cr: Abdul MD
// .yt / .ytinfo — Fast Multi-Engine YouTube Downloader (MP4 / MP3 / Info)
'use strict'
const yt = require('../../lib/youtube')
const { getUrl, hostIs } = require('../../lib/downloader')
const { fetchAndSend } = require('../../lib/mediadl')

module.exports = {
  name: 'yt',
  command: ['yt', 'ytinfo', 'youtube'],
  category: 'downloader',
  emoji: '📺',
  desc: 'YouTube video/audio download ya video info dekhein (.yt <link/title> | .yt mp3 <link/title>)',
  usage: '[mp3|mp4] <link youtube / title>',
  run: async ({ sock, msg, from, args, text, prefix, command, react, reply }) => {
    const p = prefix || '.'
    const cmd = String(command || '').toLowerCase()
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage
    const qtext = quoted?.conversation || quoted?.extendedTextMessage?.text || ''
    let raw = String(text || qtext || '').trim()

    if (!raw) {
      return reply([
        '╭───「 📺 *YOUTUBE DOWNLOADER* 」───╮',
        `│ • Video: *${p}yt <link ya naam>*`,
        `│ • Audio: *${p}yt mp3 <link ya naam>*`,
        `│ • Info : *${p}ytinfo <link ya naam>*`,
        `│ • Search: *${p}yts <naam>*`,
        '╰──────────────────────────────────╯'
      ].join('\n'))
    }

    let wantAudio = false
    if (/^(mp3|audio|yta)\s+/i.test(raw)) {
      wantAudio = true
      raw = raw.replace(/^(mp3|audio|yta)\s+/i, '').trim()
    } else if (/^(mp4|video|ytv)\s+/i.test(raw)) {
      raw = raw.replace(/^(mp4|video|ytv)\s+/i, '').trim()
    }

    react?.('⏳')
    try {
      let url = getUrl([raw])
      let info = null
      if (url && hostIs(url, ['youtube.com', 'youtu.be'])) {
        url = yt.normalizeUrl(url)
        try { info = (await yt.search(url, 1))[0] } catch {}
      } else {
        info = (await yt.search(raw, 1))[0]
        url = info.url
      }

      if (cmd === 'ytinfo') {
        const cap = [
          '╭───「 📺 *YOUTUBE VIDEO INFO* 」───╮',
          `│ 📌 *Title*    : ${info?.title || 'YouTube Video'}`,
          `│ 👤 *Channel*  : ${info?.channel || '-'}`,
          `│ ⏱️ *Duration* : ${info?.duration || '-'}`,
          `│ 👀 *Views*    : ${info?.views || '-'}`,
          `│ 🔗 *Link*     : ${url}`,
          '├───────────────────────────────────┤',
          `│ • Video: *${p}ytmp4 ${url}*`,
          `│ • Audio: *${p}ytmp3 ${url}*`,
          '╰───────────────────────────────────╯'
        ].join('\n')
        if (info?.thumb) {
          await sock.sendMessage(from, { image: { url: info.thumb }, caption: cap }, { quoted: msg }).catch(() => reply(cap))
        } else {
          await reply(cap)
        }
        react?.('✅')
        return
      }

      const caption = `📺 *${info?.title || 'YouTube'}*\n👤 ${info?.channel || 'YouTube'} • ⏱️ ${info?.duration || ''}\n🔗 ${url}`
      await fetchAndSend(sock, from, msg, url, { audio: wantAudio, max: 1, caption })
      react?.('✅')
    } catch (err) {
      react?.('❌')
      return reply(`❌ YouTube download fail: ${err.message}`)
    }
  }
}

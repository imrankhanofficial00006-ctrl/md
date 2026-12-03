// cr: Abdul MD
// .ttmp3 / .ttaudio / .tiktokmp3 — Anti-403 TikTok Audio Downloader with Multi-Engine Fallback
'use strict'
const S = require("../../lib/adapter/core.js")
const dl = require("../../lib/downloader.js")
const { fetchAndSend } = require("../../lib/mediadl.js")

const handler = async (m, { sock, text, prefix, command, reply }) => {
  const pfx = prefix || '.'
  const botName = global.namaBot || global.botname || 'Abdul MD'
  const input = text || (m.quoted && (m.quoted.text || m.quoted.caption))

  if (!input) {
    return reply(
      '🎵 *TIKTOK AUDIO DOWNLOADER*\n\n' +
      'Download karein audio/soundtrack seedha se video TikTok.\n\n' +
      '*Usage Example:*\n' +
      '• `' + pfx + command + ' https://vt.tiktok.com/xxxxxx/`\n' +
      '• Message par reply karein link TikTok ke sath `' + pfx + command + '`'
    )
  }

  const urlMatch = input.trim().match(/https?:\/\/(?:[a-zA-Z0-9-]+\.)?tiktok\.com\/\S+/i)
  if (!urlMatch) return reply('❌ URL ghalat hai. Make sure karein menyertakan link TikTok jo sahi.')
  const targetUrl = urlMatch[0]

  await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null)

  try {
    const d = await dl.tiktok(targetUrl)
    if (!d.audio) throw new Error('Audio URL nahi mila')

    const caption = [
      '🎵 *TIKTOK AUDIO IDENTIFIED*',
      '',
      '• 📌 *Title:* ' + (d.title ? d.title.slice(0, 100) : '-'),
      '• 👤 *Author:* ' + (d.author || '-') + (d.username ? ' (@' + d.username + ')' : ''),
      '• 🎼 *Sound:* ' + (d.musicTitle || 'tiktok_audio') + (d.musicAuthor ? ' - ' + d.musicAuthor : ''),
      '• 👁️ *Plays:* ' + Number(d.plays || 0).toLocaleString(),
      '• ❤️ *Likes:* ' + Number(d.likes || 0).toLocaleString(),
      '',
      '© ' + botName
    ].join('\n')

    await reply(caption)
    const { buffer } = await dl.fetchBuffer(d.audio)
    const cleanTitle = (d.musicTitle || 'tiktok_audio').replace(/[\\/:*?"<>|]/g, '').trim().slice(0, 60) || 'tiktok_audio'
    await dl.sendBuffer(sock, m.chat, m, buffer, 'audio', { filename: `${cleanTitle}.mp3`, mime: 'audio/mpeg' })
    await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null)
  } catch (e) {
    try {
      await fetchAndSend(sock, m.chat, m, targetUrl, { audio: true, max: 1 })
      await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null)
    } catch (e2) {
      await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null)
      return reply('❌ Nakaam download kar raha audio TikTok: ' + (e2.message || e.message || e))
    }
  }
}

handler.help = ['ttmp3 <link tiktok>', 'ttaudio <link tiktok>']
handler.tags = ['downloader']
handler.command = ['ttmp3', 'ttaudio', 'tiktokmp3', 'tiktokaudio']
handler.limit = true

module.exports = S.wrap(handler, {"category": "downloader"})

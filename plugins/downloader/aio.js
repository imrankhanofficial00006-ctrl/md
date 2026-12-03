// cr: Abdul MD
// .aio / .aiodl / .allindl — Anti-403 All-In-One Downloader with Full Multi-Engine Fallback
'use strict'
const S = require("../../lib/adapter/core.js")
const axios = require('axios')
const dl = require('../../lib/downloader')
const { fetchAndSend } = require('../../lib/mediadl')

const handler = async (m, { sock, text, reply, usedPrefix, command }) => {
  const botName = global.namaBot || global.botname || 'Abdul MD'
  const raw = (text || (m.quoted ? (m.quoted.text || m.quoted.caption) : ''))?.trim()
  const urlTarget = raw?.match(/https?:\/\/[^\s]+/i)?.[0]

  if (!urlTarget) {
    return reply(
      `📥 *ALL-IN-ONE DOWNLOADER*\n\n` +
      `Format:\n` +
      `• \`${usedPrefix + command} <url media>\`\n` +
      `• Ya reply karein paigham jo contains link ke sath \`${usedPrefix + command}\`\n\n` +
      `*Misaal:*\n` +
      `• \`${usedPrefix + command} https://vm.tiktok.com/ZSXwf1TAm/\``
    )
  }

  await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null)

  try {
    const apiUrl = `https://api.nexray.eu.cc/downloader/aio?url=${encodeURIComponent(urlTarget)}`
    const { data: json } = await axios.get(apiUrl, { headers: { 'User-Agent': dl.UA }, timeout: 20000 })
    if (!json?.status || !json.result?.medias?.length) throw new Error(json?.message || 'nexray unavailable')

    const data = json.result
    const media =
      data.medias.find((v) => v.type === 'video' && v.quality === 'hd_no_watermark') ||
      data.medias.find((v) => v.type === 'video') ||
      data.medias.find((v) => v.type === 'image') ||
      data.medias.find((v) => v.type === 'audio')

    if (!media?.url) throw new Error('No media URL')

    const caption = [
      '📥 *ALL-IN-ONE DOWNLOADER*',
      '─────────────────────────',
      `👤 *Author:* ${data.author || '-'}`,
      `⏱️ *Duration:* ${data.duration ? Math.floor(data.duration / 1000) + 's' : '-'}`,
      `📌 *Title:* ${data.title || '-'}`,
      '',
      `© ${botName}`
    ].join('\n')

    const { buffer, mime } = await dl.fetchBuffer(media.url)
    const kind = media.type === 'audio' ? 'audio' : media.type === 'image' ? 'image' : dl.kindOf(mime, '', 'video')
    const safeTitle = (data.title || 'media').replace(/[\\/:*?"<>|]/g, '').slice(0, 60) || 'media'
    await dl.sendBuffer(sock, m.chat, m, buffer, kind, { filename: `${safeTitle}.${kind === 'audio' ? 'mp3' : kind === 'image' ? 'jpg' : 'mp4'}`, caption })
    await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null)
  } catch (e) {
    // Full multi-engine fallback (YouTube multi-API, TikWM, TikTok mobile, IG scrapers, btch, cobaltpool, yt-dlp)
    try {
      await fetchAndSend(sock, m.chat, m, urlTarget, { audio: false, max: 5, caption: `📥 *ALL-IN-ONE DOWNLOADER*\n© ${botName}` })
      await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null)
    } catch (e2) {
      await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null)
      return reply(`❌ Nakaam downloading media: ${e2.message || e.message || e}`)
    }
  }
}

handler.help = ['aio <url>']
handler.tags = ['downloader']
handler.command = ['aio', 'aiodl']
handler.limit = true

module.exports = S.wrap(handler, {"category": "downloader", "extra": ["allindl"]})

// cr: Abdul MD
// .ig / .igdl / .instagram / .reels — Anti-403 Instagram Downloader with Multi-Engine Fallback
'use strict'
const S = require("../../lib/adapter/core.js")
const axios = require('axios')
const dl = require('../../lib/downloader')
const { fetchAndSend } = require('../../lib/mediadl')

const BASE_URL = 'https://igexport.com'
const delay = (ms) => new Promise((r) => setTimeout(r, ms))

const handler = async (m, { sock, text, args, reply, usedPrefix, command }) => {
  const botName = global.namaBot || global.botname || 'Abdul MD'
  const rawUrl = text || (m.quoted ? (m.quoted.text || m.quoted.caption) : '') || args[0]

  const igMatch = rawUrl?.match(/https?:\/\/(?:www\.)?instagram\.com\/(?:p|reel|reels|tv|stories)\/[^\s]+/i)
  const targetUrl = igMatch ? igMatch[0] : null

  if (!targetUrl) {
    return reply(
      `📸 *INSTAGRAM DOWNLOADER*\n\n` +
      `Format:\n` +
      `• \`${usedPrefix + command} <URL Post / Reel Instagram>\`\n` +
      `• Ya reply karein paigham jo contains link ke sath \`${usedPrefix + command}\`\n\n` +
      `*Misaal:*\n` +
      `• \`${usedPrefix + command} https://www.instagram.com/reel/C8xyz123/\``
    )
  }

  await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null)

  try {
    const isReel = /instagram\.com\/(?:reel|reels|tv)\//i.test(targetUrl)
    const endpoint = isReel
      ? `${BASE_URL}/api/ig-reels/?url=${encodeURIComponent(targetUrl)}`
      : `${BASE_URL}/api/ig-photo/?url=${encodeURIComponent(targetUrl)}`

    const { data } = await axios.get(endpoint, {
      headers: {
        'User-Agent': dl.UA,
        Accept: 'application/json',
        Referer: `${BASE_URL}/id/video-download/`
      },
      timeout: 20000
    })

    if (!data?.ok) throw new Error('igexport unavailable')

    if (isReel && data.media?.videoUrl) {
      const { buffer } = await dl.fetchBuffer(data.media.videoUrl)
      const caption = `🎬 *INSTAGRAM REELS DOWNLOADER*\n─────────────────────────\n© ${botName}`
      await dl.sendBuffer(sock, m.chat, m, buffer, 'video', { filename: data.media?.filename || 'instagram_reel.mp4', caption })
      await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null)
      return
    }

    const items = (data.media?.items || []).filter((item) => item?.url)
    if (!items.length) throw new Error('No media items')

    for (let i = 0; i < Math.min(items.length, 10); i++) {
      const item = items[i]
      const { buffer, mime } = await dl.fetchBuffer(item.url)
      const kind = item.type === 'video' || /^video\//i.test(mime) ? 'video' : 'image'
      const caption = items.length > 1
        ? `📸 *Instagram Media* [${i + 1}/${items.length}]\n\n© ${botName}`
        : `✨ *Instagram Downloaded*\n\n© ${botName}`
      await dl.sendBuffer(sock, m.chat, m, buffer, kind, { filename: item.filename || (kind === 'video' ? 'instagram.mp4' : 'instagram.jpg'), caption })
      if (items.length > 1 && i < items.length - 1) await delay(1000)
    }
    await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null)
  } catch (e) {
    // Automatic fallback to mediadl (savefromins -> instaloadr -> btch -> cobaltpool -> yt-dlp)
    try {
      await fetchAndSend(sock, m.chat, m, targetUrl, { audio: false, max: 10, caption: `✨ *Instagram Downloaded*\n© ${botName}` })
      await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null)
    } catch (e2) {
      await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null)
      return reply(`❌ Download karne mein nakami hui media Instagram: ${e2.message || e.message || e}`)
    }
  }
}

handler.help = ['igdl2 <url>', 'igexport <url>']
handler.tags = ['downloader']
handler.command = ['igdl', 'instagram', 'ig']
handler.limit = true

module.exports = S.wrap(handler, {"category": "downloader", "extra": ["reels"]})

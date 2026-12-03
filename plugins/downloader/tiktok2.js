// cr: Abdul MD
// .tt2 / .ttdl2 / .tiktok2 — Anti-403 TikTok Video + Audio Downloader with Multi-Engine Fallback
'use strict'
const S = require("../../lib/adapter/core.js")
const dl = require("../../lib/downloader.js")
const { fetchAndSend } = require("../../lib/mediadl.js")

const formatNumber = (number) => Number(number || 0).toLocaleString()
const formatDuration = (seconds) => {
  if (!seconds) return '00:00'
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = Math.floor(seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

const handler = async (m, { sock, text, command, usedPrefix }) => {
  const input = m.quoted?.text || text
  if (!input) {
    return m.reply(`*TIKTOK DOWNLOADER*\n\n• Download:\n${usedPrefix + command} link`)
  }
  const parseUrl = input.match(/https?:\/\/(?:[a-zA-Z0-9-]+\.)?tiktok\.com\/[^\s]+/i)?.[0]
  if (!parseUrl) return m.reply('Link TikTok ghalat hai')

  try {
    const data = await dl.tiktok(parseUrl)
    const caption = `*TIKTOK DOWNLOADER*

• Unwan: ${data.title || '-'}
• Region: ${data.region || '-'}
• Duration: ${formatDuration(data.duration)}
• Views: ${formatNumber(data.plays)}
• Comment: ${formatNumber(data.comments)}
• Share: ${formatNumber(data.shares)}
• Uploader: ${data.author || '-'}`

    if (data.images?.length) {
      for (let i = 0; i < Math.min(data.images.length, 8); i++) {
        const { buffer } = await dl.fetchBuffer(data.images[i])
        await dl.sendBuffer(sock, m.chat, m, buffer, 'image', { caption: i === 0 ? caption : undefined })
      }
    } else if (data.video || data.sdVideo) {
      const { buffer } = await dl.fetchBuffer(data.video || data.sdVideo)
      await dl.sendBuffer(sock, m.chat, m, buffer, 'video', { filename: 'tiktok.mp4', caption })
    } else {
      throw new Error('Video nahi mila')
    }

    if (data.audio) {
      try {
        const { buffer } = await dl.fetchBuffer(data.audio)
        await dl.sendBuffer(sock, m.chat, m, buffer, 'audio', { filename: `${(data.title || 'tiktok').slice(0, 60)}.mp3` })
      } catch {}
    }
  } catch (e) {
    try {
      await fetchAndSend(sock, m.chat, m, parseUrl, { audio: false, max: 8, caption: '*TIKTOK DOWNLOADER*' })
    } catch (e2) {
      m.reply('❌ TikTok download fail: ' + (e2.message || e.message))
    }
  }
}

handler.command = ['tt2', 'ttdl2', 'tiktok2']
handler.limit = true

module.exports = S.wrap(handler, {"category": "downloader"})

// cr: Abdul MD
// TikTok No-Watermark HD Video & Photo Slideshow Downloader (.tiktok / .tt) — Anti-403 + Multi-Engine Fallback
'use strict'
const dl = require('../../lib/downloader')
const { fetchAndSend } = require('../../lib/mediadl')

module.exports = {
  name: 'tiktok',
  command: ['tiktok', 'tt'],
  category: 'downloader',
  emoji: '🎬',
  plain: true,
  desc: 'TikTok Video (No Watermark HD) ya Photo Slideshow download karein',
  usage: '<tiktok_url>',
  run: async ({ sock, from, msg, text, prefix, reply }) => {
    const p = prefix || '.'
    const url = (text || '').match(/https?:\/\/[^\s]+/i)?.[0]
    if (!url || !/tiktok\.com/i.test(url)) {
      return reply(`⚠️ Sahi TikTok link dein.\n*Example:* \`${p}tiktok https://vt.tiktok.com/xxxx\``)
    }
    const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
    try {
      const d = await dl.tiktok(url)
      const cap = `🎬 *TikTok Downloader — Abdul MD*\n▸ *Title:* ${d.title || '-'}\n▸ *Author:* ${d.author || '-'}\n▸ *Views:* ${Number(d.plays || 0).toLocaleString()} | ❤️ ${Number(d.likes || 0).toLocaleString()}`

      if (d.images.length) {
        for (let i = 0; i < Math.min(d.images.length, 8); i++) {
          const { buffer } = await dl.fetchBuffer(d.images[i])
          await rawSend(from, { image: buffer, caption: i === 0 ? cap : undefined }, { quoted: msg })
        }
        return
      }
      const vidUrl = d.video || d.sdVideo
      if (!vidUrl) throw new Error('TikWM video URL missing')
      const { buffer } = await dl.fetchBuffer(vidUrl)
      return dl.sendBuffer(sock, from, msg, buffer, 'video', { filename: 'tiktok.mp4', caption: cap })
    } catch (e) {
      // Automatic multi-engine fallback (tiktokmobile -> snaptik -> btch -> cobalt -> yt-dlp)
      try {
        await fetchAndSend(sock, from, msg, url, { audio: false, max: 8, caption: '🎬 *TikTok Downloader — Abdul MD*' })
      } catch (e2) {
        return reply('❌ TikTok download fail ho gaya: ' + (e2.message || e.message || 'Dobara try karein.'))
      }
    }
  }
}

// cr: Abdul MD
'use strict'
const axios = require('axios')

module.exports = {
  name: 'ttimg',
  command: ['ttimg', 'tiktokimg', 'ttslide'],
  category: 'downloader',
  emoji: '📸',
  plain: true,
  desc: 'TikTok Photo Slideshow Download karein',
  usage: '<tiktok_url>',
  run: async ({ sock, from, msg, text, prefix, reply }) => {
    const p = prefix || '.'
    const url = (text || '').match(/https?:\/\/[^\s]+/i)?.[0]
    if (!url || !/tiktok\.com/i.test(url)) {
      return reply(`⚠️ Sahi TikTok link dein.\nExample: *${p}ttimg https://vt.tiktok.com/xxxx*`)
    }
    try {
      const r = await axios.get(`https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`, {
        headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 20000
      })
      const data = r.data?.data
      if (!data) return reply('❌ TikTok data load nahi ho saka. Link check karein.')
      const images = data.images || []
      const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
      if (!images.length) {
        if (data.play) {
          const vid = await axios.get(data.play, { responseType: 'arraybuffer', timeout: 30000 })
          await rawSend(from, { video: Buffer.from(vid.data), caption: `🎬 *TikTok Video* — ${data.title || 'Abdul MD'}` }, { quoted: msg })
          return
        }
        return reply('❌ Is link mein koi slideshow photos nahi milein.')
      }
      const cap = `📸 *TikTok Slideshow* (${images.length} photos)\n▸ *Title:* ${data.title || '-'}\n▸ *Author:* ${data.author?.nickname || '-'}`
      for (let i = 0; i < Math.min(images.length, 6); i++) {
        const img = await axios.get(images[i], { responseType: 'arraybuffer', timeout: 20000 })
        await rawSend(from, { image: Buffer.from(img.data), caption: i === 0 ? cap : undefined }, { quoted: msg })
      }
    } catch (e) {
      return reply('❌ TikTok download fail ho gaya: ' + (e.message || 'Dobara try karein.'))
    }
  }
}

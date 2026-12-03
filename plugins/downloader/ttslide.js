// cr: Abdul MD
// download/ttslide — ek file: metadata + code feature (gabungan se engine7/plugins/download/ttslide.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "ttslide",
  "command": [
    "tiktokslide"
  ],
  "category": "downloader",
  "desc": "Fetch kar raha hai tamam Image se TikTok photo/slideshow",
  "usage": ".ttslide <url>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 15,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/download").split('\\').join('/')
module.exports = __hm.plugin("download/ttslide", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ttslide.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /*
 Extra Features Result audit FURINA V17 → Abdul MD.
 */
  
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
      name: 'ttslide',
      alias: ['tiktokslide'],
      category: 'downloader',
      description: 'Fetch kar raha hai sab tasveer se TikTok photo/slideshow',
      usage: '.ttslide <url>',
      example: '.ttslide https://vt.tiktok.com/xxxx/',
      cooldown: 15,
      energi: 1,
      isEnabled: true
  }
  
  const API_URL = 'https://btch.us.kg/download/tiktokslide'
  
  async function handler(m, { sock }) {
      const url = m.text?.trim()
      if (!url) return m.reply(`Misaal: ${m.prefix}ttslide https://vt.tiktok.com/xxxx/`)
      if (!/tiktok\.com/i.test(url)) return m.reply('❌ URL zaroori hai se TikTok.')
  
      try {
          m.react('⏳')
          const { data } = await axios.get(API_URL, {
              params: { url },
              timeout: 30000,
              headers: { 'User-Agent': 'Mozilla/5.0' }
          })
          const images = data?.result?.images
          if (!Array.isArray(images) || images.length === 0) throw new Error('Tasveer slideshow nahi mila')
          const caption = data?.result?.title || 'TikTok Slideshow'
          for (const image of images) {
              if (!image) continue
              await sock.sendMessage(m.chat, { image: { url: image }, caption }, { quoted: m })
          }
          m.react('✅')
      } catch (error) {
          console.error('[ttslide]', error)
          m.react('❌')
          return m.reply('❌ Nakaam fetch kar raha hai TikTok slideshow. API shayad ho raha bermasalah.')
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

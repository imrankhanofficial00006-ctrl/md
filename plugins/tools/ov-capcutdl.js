// cr: Abdul MD
// download/capcutdl — ek file: metadata + code feature (gabungan se engine1/plugins/download/capcutdl.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "capcutdl",
  "command": [
    "capcutdl",
    "ccdl",
    "capcut",
    "cc"
  ],
  "category": "downloader",
  "desc": "Download video CapCut",
  "usage": ".ccdl <url>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  },
  "override": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/download").split('\\').join('/')
module.exports = __hm.plugin("download/capcutdl", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/capcutdl.js'
  const module = { exports: {} }; const exports = module.exports;
  const { capcut } = require('btch-downloader')
  
  const pluginConfig = {
      name: 'capcutdl',
      alias: ['ccdl', 'capcut', 'cc'],
      category: 'downloader',
      description: 'Download video CapCut',
      usage: '.ccdl <url>',
      example: '.ccdl https://www.capcut.com/t/xxx',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const url = m.text?.trim()
      
      if (!url) {
          return m.reply(
              `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
              `> \`${m.prefix}ccdl <url>\`\n\n` +
              `> Misaal:\n` +
              `> \`${m.prefix}ccdl https://www.capcut.com/t/xxx\``
          )
      }
      
      if (!url.match(/capcut\.com/i)) {
          return m.reply(`❌ *Ehh~* URL ghalat hai. Istemal karein link CapCut~ 🥺`)
      }
      
      await m.react('🕕')
      
      try {
          const data = await capcut(url)
          
          if (!data?.status || !data?.originalVideoUrl) {
              return m.reply(`❌ *Gomen ne~* Nakaam fetch kar raha hai video. Koshish karein link doosra~ 🥺`)
          }
          
          await sock.sendMedia(m.chat, data.originalVideoUrl, null, m, {
              type: 'video',
              contextInfo: {
                  forwardingScore: 99,
                  isForwarded: true
              }
          })
          
      } catch (err) {
          return m.reply(`❌ *Gomen ne~* ✦\n\n> ${err.message}\n\n_Ai ho chuka koshish karein jo Best lekin nakaam bhi... koshish karein dobara baad mein ya~ 🌸_`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  
  return module.exports
})

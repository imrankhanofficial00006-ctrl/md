// cr: Abdul MD
// download/cocofundl — ek file: metadata + code feature (gabungan se engine1/plugins/download/cocofundl.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "cocofundl",
  "command": [
    "cocofundl",
    "cfdl",
    "cocofun"
  ],
  "category": "downloader",
  "desc": "Download video CocoFun",
  "usage": ".cfdl <url>",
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
module.exports = __hm.plugin("download/cocofundl", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cocofundl.js'
  const module = { exports: {} }; const exports = module.exports;
  const { cocofun } = require('btch-downloader')
  
  const pluginConfig = {
      name: 'cocofundl',
      alias: ['cfdl', 'cocofun', 'cf'],
      category: 'downloader',
      description: 'Download video CocoFun',
      usage: '.cfdl <url>',
      example: '.cfdl https://www.cocofun.com/share/post/xxx',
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
              `> \`${m.prefix}cfdl <url>\`\n\n` +
              `> Misaal:\n` +
              `> \`${m.prefix}cfdl https://www.cocofun.com/share/post/xxx\``
          )
      }
      
      if (!url.match(/cocofun\.com/i)) {
          return m.reply(`❌ *Ehh~* URL ghalat hai. Istemal karein link CocoFun~ 🥺`)
      }
      
      await m.react('🕕')
      
      try {
          const data = await cocofun(url)
          
          if (!data?.status || !data?.result) {
              return m.reply(`❌ *Gomen ne~* Nakaam fetch kar raha hai video. Koshish karein link doosra~ 🥺`)
          }
          
          const result = data.result
          const videoUrl = result.no_watermark || result.watermark
          
          if (!videoUrl) {
              return m.reply(`❌ *Ehh~* Video nahi mila~ 🥺`)
          }
          
          await sock.sendMedia(m.chat, videoUrl, null, m, {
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

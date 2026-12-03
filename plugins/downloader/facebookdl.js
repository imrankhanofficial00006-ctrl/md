// cr: Abdul MD
// download/facebookdl — ek file: metadata + code feature (gabungan se engine3/plugins/download/facebookdl.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "facebookdl",
  "command": [
    "facebookdl",
    "fbdown"
  ],
  "category": "downloader",
  "desc": "Download video Facebook",
  "usage": ".facebookdl <url>",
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
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/download").split('\\').join('/')
module.exports = __hm.plugin("download/facebookdl", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/facebookdl.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { fbdown } = require("../../lib/ext/src/scraper/fbdown.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: 'facebookdl',
      alias: ['fbdown', 'fb', 'facebook', 'fbdl'],
      category: 'downloader',
      description: 'Download video Facebook',
      usage: '.facebookdl <url>',
      example: '.facebookdl https://www.facebook.com/watch?v=xxx',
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
              `⚠️ *METHOD Istemal karein*\n\n` +
              `- \`${m.prefix}facebookdl <url>\`\n\n` +
              `*Contoh:*\n` +
              `- \`${m.prefix}fbdown https://www.facebook.com/watch?v=xxx\``
          )
      }
      
      if (!url.match(/facebook\.com|fb\.watch|fb\.com/i)) {
          return m.reply(`❌ URL ghalat hai. Istemal karein link Facebook.`)
      }
      
      await m.react('🕕')
      
      try {
          const data = await fbdown(url)
          
          if (!data?.status || !data.result || !data.result.medias || data.result.medias.length === 0) {
              const { fetchAndSend } = require("../../lib/mediadl.js")
              await fetchAndSend(sock, m.chat, m, url, { audio: false, max: 1, caption: "🎥 *FACEBOOK DOWNLOADER*" })
              await m.react('✅')
              return
          }
          
          // Find HD if available, else SD, else first item
          let video = data.result.medias.find(m => m.quality === "hd") || 
                      data.result.medias.find(m => m.quality === "sd") || 
                      data.result.medias[0];
          
          if (!video || !video.url) {
              await m.react('❌')
              return m.reply(`❌ Video nahi mila mein link wo.\n\n_Catatan: System waqt ye abhi nahi supporting download Photo Facebook, sirf video._`)
          }
          
          let caption = `🎥 *FACEBOOK DOWNLOADER*\n\n`
          caption += `*Unwan:* ${data.result.title || "Video Facebook"}\n`
          caption += `*Kualitas:* ${video.quality ? video.quality.toUpperCase() : "Normal"}\n`
          if (video.formattedSize) {
              caption += `*Ukuran:* ${video.formattedSize}\n`
          }
          caption += `\n_Catatan: Feature ye nahi mensupport postingan Photo._`
  
          await sock.sendMedia(m.chat, video.url, caption, m, {
              type: 'video',
              contextInfo: {
                  forwardingScore: 99,
                  isForwarded: true
              }
          })
          
          await m.react('✅')
      } catch (err) {
          try {
              const { fetchAndSend } = require("../../lib/mediadl.js")
              await fetchAndSend(sock, m.chat, m, url, { audio: false, max: 1, caption: "🎥 *FACEBOOK DOWNLOADER*" })
              await m.react('✅')
              return
          } catch (e2) {
              await m.react('❌')
              return m.reply(`❌ Facebook download fail: ${e2.message || err.message}`)
          }
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

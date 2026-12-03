// cr: Abdul MD
// ai/tofigure — ek file: metadata + code feature (gabungan se engine3/plugins/ai/tofigure.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "tofigure",
  "command": [
    "tofigure",
    "figure",
    "figurestyle"
  ],
  "category": "ai",
  "desc": "change karein Image ke style Figure/Action",
  "usage": ".tofigure (reply Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 30,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/tofigure", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tofigure.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { uploadImage } = require("../../lib/ext/src/lib/haimiya-uploader.js");
  const { f } = require("../../lib/ext/src/lib/haimiya-http.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'tofigure',
      alias: ['figure', 'figurestyle'],
      category: 'ai',
      description: 'Tabdeel karein tasveer ke style Figure/Action',
      usage: '.tofigure (reply tasveer)',
      example: '.tofigure',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 30,
      energi: 2,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
      
      if (!isImage) {
          return m.reply(`🎭 *ꜰɪɢᴜʀᴇ sᴛʏʟᴇ*\n\n> Bhejein/reply tasveer ke liye tabdeel kiya gaya ke style Figure\n\n\`${m.prefix}tofigure\``)
      }
      
      m.react('🕕')
      try {
          let buffer
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download()
          } else if (m.isMedia) {
              buffer = await m.download()
          }
          
          if (!buffer) {
              m.react('❌')
              return m.reply(`❌ Nakaam downloading tasveer`)
          }
          
          const imageUrl = await uploadImage(buffer, 'image.jpg')
          
          const apiUrl = `https://api-faa.my.id/faa/tofigura?url=${encodeURIComponent(imageUrl)}`
          const res = await axios.get(apiUrl, { responseType: 'arraybuffer' })
          
          m.react('✅')
          
          await sock.sendMedia(m.chat, Buffer.from(res.data), null, m, {
              type: 'image',
          })
          
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// ai/toghibli — ek file: metadata + code feature (gabungan se engine3/plugins/ai/toghibli.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "toghibli",
  "command": [
    "toghibli",
    "ghiblistyle"
  ],
  "category": "ai",
  "desc": "change karein Image ke style Ghibli",
  "usage": ".toghibli (reply Image)",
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
module.exports = __hm.plugin("ai/toghibli", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/toghibli.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { uploadImage } = require("../../lib/ext/src/lib/haimiya-uploader.js");
  const { f } = require("../../lib/ext/src/lib/haimiya-http.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'toghibli',
      alias: ['ghibli', 'ghiblistyle'],
      category: 'ai',
      description: 'Tabdeel karein tasveer ke style Ghibli',
      usage: '.toghibli (reply tasveer)',
      example: '.toghibli',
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
          return m.reply(`🎨 *ɢʜɪʙʟɪ sᴛʏʟᴇ*\n\n> Bhejein/reply tasveer ke liye tabdeel kiya gaya ke style Ghibli\n\n\`${m.prefix}toghibli\``)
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
          
          const res = await f(`https://api-faa.my.id/faa/toghibli?url=${encodeURIComponent(imageUrl)}`, 'arrayBuffer')
          
          m.react('✅')
          
          await sock.sendMedia(m.chat, Buffer.from(res), null, m, {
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

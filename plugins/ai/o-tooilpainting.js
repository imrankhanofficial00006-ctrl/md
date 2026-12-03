// cr: Abdul MD
// ai/tooilpainting — ek file: metadata + code feature (gabungan se engine3/plugins/ai/tooilpainting.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "tooilpainting",
  "command": [
    "tooilpainting",
    "oilpainting",
    "tooil",
    "oil"
  ],
  "category": "ai",
  "desc": "change karein Photo ban gaya gaya Painting minyak (oil painting)",
  "usage": ".tooilpainting (reply/send karein Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": true,
  "admin": false,
  "botAdmin": false,
  "cooldown": 60,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/tooilpainting", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tooilpainting.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { live3d } = require("../../lib/ext/src/scraper/seaart.e3.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'tooilpainting',
      alias: ['oilpainting', 'tooil', 'oil'],
      category: 'ai',
      description: 'Tabdeel karein Photo ban gaya gaya Painting minyak (oil painting)',
      usage: '.tooilpainting (reply/bhejein tasveer)',
      example: '.tooilpainting',
      isOwner: false,
      isPremium: true,
      isGroup: false,
      isPrivate: false,
      cooldown: 60,
      energi: 3,
      isEnabled: true
  }
  
  const PROMPT = `Transform this image into a classical oil painting style. 
  Apply thick brushstrokes, rich colors, and the texture of traditional oil paint on canvas. 
  Keep the original composition but make it look like a masterpiece painting 
  with visible brushwork, artistic color blending, and that timeless gallery-quality aesthetic.`
  
  async function handler(m, { sock }) {
      const isImage = m.isImage || (m.quoted && (m.quoted.isImage || m.quoted.type === 'imageMessage'))
      
      if (!isImage) {
          return m.reply(
              `🖼️ *ᴛᴏ ᴏɪʟ ᴘᴀɪɴᴛɪɴɢ*\n\n` +
              `> Bhejein/reply tasveer ke liye tabdeel kiya gaya ke gaya Painting minyak\n\n` +
              `\`${m.prefix}tooilpainting\``
          )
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
          
          const result = await live3d(buffer, PROMPT)
          
          m.react('✅')
          
          await sock.sendMedia(m.chat, result.image, null, m, {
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

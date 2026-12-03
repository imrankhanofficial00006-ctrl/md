// cr: Abdul MD
// ai/tocermin — ek file: metadata + code feature (gabungan se engine3/plugins/ai/tocermin.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "tocermin",
  "command": [
    "tocermin",
    "tomirror"
  ],
  "category": "ai",
  "desc": "change karein Photo ban gaya Effect Mirror (mirror reflection)",
  "usage": ".tocermin (reply/send karein Image)",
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
module.exports = __hm.plugin("ai/tocermin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tocermin.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { live3d } = require("../../lib/ext/src/scraper/seaart.e3.js");
  
  const pluginConfig = {
      name: 'tocermin',
      alias: ['mirror', 'tomirror'],
      category: 'ai',
      description: 'Tabdeel karein Photo ban gaya Effect Mirror (mirror reflection)',
      usage: '.tocermin (reply/bhejein tasveer)',
      example: '.tocermin',
      isOwner: false,
      isPremium: true,
      isGroup: false,
      isPrivate: false,
      cooldown: 60,
      energi: 3,
      isEnabled: true
  }
  
  const PROMPT = `Create a mirror reflection effect of this image. 
  Add a realistic reflection as if the subject is in front of a mirror or reflective surface. 
  Ensure symmetry, smooth reflection blending, realistic lighting and shadows. 
  Keep the original identity and details, high quality, photorealistic.`
  
  async function handler(m, { sock }) {
      const isImage = m.isImage || (m.quoted && (m.quoted.isImage || m.quoted.type === 'imageMessage'))
      
      if (!isImage) {
          return m.reply(
              `🪞 *ᴛᴏ ᴄᴇʀᴍɪɴ*\n\n` +
              `> Bhejein/reply tasveer ke liye Effect Mirror\n\n` +
              `\`${m.prefix}tocermin\``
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

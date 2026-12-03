// cr: Abdul MD
// ai/to3d — ek file: metadata + code feature (gabungan se engine3/plugins/ai/to3d.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "to3d",
  "command": [
    "to3d",
    "3d",
    "3dfy",
    "to3dmodel"
  ],
  "category": "ai",
  "desc": "change karein Photo ban gaya gaya 3D render",
  "usage": ".to3d (reply/send karein Image)",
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
module.exports = __hm.plugin("ai/to3d", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/to3d.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { live3d } = require("../../lib/ext/src/scraper/seaart.e3.js");
  
  const pluginConfig = {
      name: 'to3d',
      alias: ['3d', '3dfy', 'to3dmodel'],
      category: 'ai',
      description: 'Tabdeel karein Photo ban gaya gaya 3D render',
      usage: '.to3d (reply/bhejein tasveer)',
      example: '.to3d',
      isOwner: false,
      isPremium: true,
      isGroup: false,
      isPrivate: false,
      cooldown: 60,
      energi: 3,
      isEnabled: true
  }
  
  const PROMPT = `Transform this image into a high-quality 3D rendered style like Pixar or DreamWorks CGI. 
  Apply realistic lighting, smooth textures, and that polished 3D animated movie look. 
  Keep the original composition but make it look like a frame from a modern 3D animated film 
  with subsurface scattering on skin, detailed hair, and cinematic lighting.`
  
  async function handler(m, { sock }) {
      const isImage = m.isImage || (m.quoted && (m.quoted.isImage || m.quoted.type === 'imageMessage'))
      
      if (!isImage) {
          return m.reply(
              `🎮 *ᴛᴏ 3ᴅ*\n\n` +
              `> Bhejein/reply tasveer ke liye tabdeel kiya gaya ke gaya 3D\n\n` +
              `\`${m.prefix}to3d\``
          )
      }
      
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
          
          await m.react('🕕')
          
          const result = await live3d(buffer, PROMPT)
          
          m.react('✅')
          
          await sock.sendMedia(m.chat, result.image, null, m, {
              type: 'image'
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

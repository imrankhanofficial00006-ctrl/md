// cr: Abdul MD
// sticker/attp — ek file: metadata + code feature (gabungan se engine3/plugins/sticker/attp.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "attp",
  "command": [
    "attp",
    "attp3",
    "attp2"
  ],
  "category": "sticker",
  "desc": "banayein sticker animated text",
  "usage": ".attp <teks>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/attp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/attp.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { addExifToWebp } = require("../../lib/ext/src/lib/haimiya-exif.js");
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { f } = require("../../lib/ext/src/lib/haimiya-http.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const NEOXR_APIKEY = config.APIkey?.neoxr || ''
  const pluginConfig = {
      name: 'attp',
      alias: ['attp2', 'attp3'],
      category: 'sticker',
      description: 'Bana raha sticker animated text',
      usage: '.attp <text>',
      example: '.attp Hello World',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  function getRandomColor() {
      const colors = ['FF5733', 'C70039', '900C3F', '581845', '2E86AB', 'A23B72', 'F18F01', 'C73E1D', '3A0CA3', '7209B7', '4361EE', '4CC9F0']
      return colors[Math.floor(Math.random() * colors.length)]
  }
  async function handler(m, { sock }) {
      let text = m.text?.trim()
      if (!text && m.quoted?.text) {
          text = m.quoted.text.trim()
      }
      if (!text) {
          return m.reply(
              `🎨 *ᴀɴɪᴍᴀᴛᴇᴅ ᴛᴇxᴛ sᴛɪᴄᴋᴇʀ*\n\n` +
              `> Text likhein ke liye sticker\n\n` +
              `> Misaal: \`${m.prefix}attp Hello World\``
          )
      }
      if (text.length > 100) {
          return m.reply(`❌ Text bohot lamba hai! Max 100 Character.`)
      }
      m.react('🕕')
      try {
          const color = getRandomColor()
          const url = `https://api.neoxr.eu/api/attp3?text=${encodeURIComponent(text)}&color=${color}&apikey=${NEOXR_APIKEY}`
          const data = await f(url)
          if (!data?.status || !data?.data?.url) {
              throw new Error('API nahi returning data jo valid')
          }
          const stickerUrl = data.data.url
          const stickerRes = await f(stickerUrl, 'buffer')
          if (!stickerRes) throw new Error('Download karne mein nakami hui sticker se server')
          let finalSticker = stickerRes
          try {
              finalSticker = await addExifToWebp(stickerRes, {
                  packname: config.sticker.packname,
                  author: config.sticker.author
              })
          } catch (e) { globalThis.__haimiyaCatch?.(e);
              console.log('Exif error:', e)
          }
          await sock.sendMessage(m.chat, { sticker: finalSticker }, { quoted: m })
          m.react('✅')
      } catch (err) { globalThis.__haimiyaCatch?.(err);
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

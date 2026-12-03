// cr: Abdul MD
// sticker/emojimix — ek file: metadata + code feature (gabungan se engine3/plugins/sticker/emojimix.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "emojimix",
  "command": [
    "emojimix",
    "mixemoji",
    "emix"
  ],
  "category": "sticker",
  "desc": "Merge karein 2 emoji ban gaya 1",
  "usage": ".emojimix <emoji1><emoji2>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [
      "neoxr"
    ],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/emojimix", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/emojimix.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { f } = require("../../lib/ext/src/lib/haimiya-http.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'emojimix',
      alias: ['mixemoji', 'emix'],
      category: 'sticker',
      description: 'Merge karein 2 emoji ban gaya 1',
      usage: '.emojimix <emoji1><emoji2>',
      example: '.emojimix 😂🔥',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const text = m.text?.trim()
  
      if (!text) {
          return m.reply(
              `🎭 *ᴇᴍᴏᴊɪ ᴍɪx*\n\n` +
              `> Merge karein 2 emoji ban gaya 1\n\n` +
              `> Misaal: \`${m.prefix}emojimix 😂🔥\``
          )
      }
  
      const emojiRegex = /\p{Extended_Pictographic}/gu
      const emojis = text.match(emojiRegex)
  
      if (!emojis || emojis.length < 2) {
          return m.reply(`❌ Daalein Min 2 emoji!\n\nMisaal: ${m.prefix}emojimix 😂🔥`)
      }
  
      const emoji1 = emojis[0]
      const emoji2 = emojis[1]
  
      m.react('🕕')
  
      try {
          const apiUrl = `https://api.neoxr.eu/api/emoji?q=${encodeURIComponent(emoji1 + '_' + emoji2)}&apikey=${config.APIkey.neoxr}`
  
          const data = await f(apiUrl)
  
          if (!data.status || !data.data?.url) {
              return m.reply(`❌ Kombinasi emoji nahi mila!\n\nTry karein emoji doosra.`)
          }
  
          const imageUrl = data.data.url
  
          await sock.sendImageAsSticker(m.chat, imageUrl, m, {
              packname: config.sticker.packname,
              author: config.sticker.author
          })
  
          m.react('✅')
  
      } catch (err) { globalThis.__haimiyaCatch?.(err);
          console.log(err)
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

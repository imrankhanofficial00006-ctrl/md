// cr: Abdul MD
// canvas/oh-no — ek file: metadata + code feature (gabungan se engine7/plugins/canvas/oh-no.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "oh-no",
  "command": [
    "oh-no",
    "ohno",
    "ohnomeme"
  ],
  "category": "image",
  "desc": "banayein meme oh no",
  "usage": ".oh-no <teks>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/oh-no", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/oh-no.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
      name: 'oh-no',
      alias: ['ohno', 'ohnomeme'],
      category: 'image',
      description: 'Bana raha meme oh no',
      usage: '.oh-no <text>',
      example: '.oh-no Main bhool gaya ngerjain PR',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      let text = m.text?.trim()
      
      if (!text && m.quoted?.text) {
          text = m.quoted.text.trim()
      }
      
      if (!text) {
          return m.reply(
              `😱 *ᴏʜ ɴᴏ ᴍᴇᴍᴇ*\n\n` +
              `> Text likhein ke liye meme\n\n` +
              `> Misaal: \`${m.prefix}oh-no Main bhool gaya ngerjain PR\``
          )
      }
      
      const apikey = config.zeroApi?.lolhuman
      if (!apikey) {
          return m.reply(`❌ API key lolhuman nahi dikonfigurasi!`)
      }
      
      m.react('🕕')
      
      try {
          await sock.sendMedia(m.chat, `https://api.lolhuman.xyz/api/creator/ohno?apikey=${apikey}&text=${encodeURIComponent(text)}`, null, m, {
              type: 'image',
          })
          
          m.react('✅')
          
      } catch (err) {
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

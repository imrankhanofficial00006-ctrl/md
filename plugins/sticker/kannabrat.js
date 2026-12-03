// cr: Abdul MD
// sticker/kannabrat — ek file: metadata + code feature (gabungan se engine7/plugins/sticker/kannabrat.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "kannabrat",
  "command": [
    "kannabrat",
    "kanna",
    "kannagen"
  ],
  "category": "sticker",
  "desc": "banayein sticker Kanna ke sath Text",
  "usage": ".kannabrat <teks>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/kannabrat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kannabrat.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'kannabrat',
      alias: ['kanna', 'kannagen'],
      category: 'sticker',
      description: 'Bana raha sticker Kanna ke sath text',
      usage: '.kannabrat <text>',
      example: '.kannabrat Hello World',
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
              `🎀 *ᴋᴀɴɴᴀ ʙʀᴀᴛ*\n\n` +
              `> Text likhein ke liye sticker\n\n` +
              `> Misaal: \`${m.prefix}kannabrat Hello World\``
          )
      }
      
      if (text.length > 50) {
          return m.reply(`❌ Text bohot lamba hai! Max 50 Character.`)
      }
      
      const apikey = config.APIkey?.lolhuman
      if (!apikey) {
          return m.reply(`❌ API key lolhuman nahi dikonfigurasi!`)
      }
      
      m.react('🎀')
      
      try {
          const apiUrl = `https://api.lolhuman.xyz/api/creator/kannagen?apikey=${apikey}&text=${encodeURIComponent(text)}`
          const response = await axios.get(apiUrl, { 
              responseType: 'arraybuffer',
              timeout: 30000 
          })
          
          await sock.sendImageAsSticker(m.chat, Buffer.from(response.data), m)
          
          m.react('✅')
          
      } catch (err) {
          m.react('❌')
          m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> ${err.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

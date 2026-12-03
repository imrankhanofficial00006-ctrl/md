// cr: Abdul MD
// canvas/meme2 — ek file: metadata + code feature (gabungan se engine7/plugins/canvas/meme2.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "meme2",
  "command": [
    "meme2",
    "changemymind"
  ],
  "category": "image",
  "desc": "banayein meme change my mind",
  "usage": ".meme2 <teks>",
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
module.exports = __hm.plugin("canvas/meme2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/meme2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
      name: 'meme2',
      alias: ['changemymind'],
      category: 'image',
      description: 'Bana raha meme change my mind',
      usage: '.meme2 <text>',
      example: '.meme2 Pata hai bacem Tasty bohot',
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
              `🎭 *ᴄʜᴀɴɢᴇ ᴍʏ ᴍɪɴᴅ*\n\n` +
              `> Text likhein ke liye meme\n\n` +
              `> Misaal: \`${m.prefix}meme2 Pata hai bacem Tasty\``
          )
      }
      
      const apikey = config.zeroApi?.lolhuman
      if (!apikey) {
          return m.reply(`❌ API key lolhuman nahi dikonfigurasi!`)
      }
      
      m.react('🕕')
      
      try {
          await sock.sendMedia(m.chat, `https://api.lolhuman.xyz/api/meme4?apikey=${apikey}&text=${encodeURIComponent(text)}`, null, m, {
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

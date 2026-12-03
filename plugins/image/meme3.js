// cr: Abdul MD
// canvas/meme3 — ek file: metadata + code feature (gabungan se engine7/plugins/canvas/meme3.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "meme3",
  "command": [
    "meme3",
    "3panel"
  ],
  "category": "image",
  "desc": "banayein meme 3 panel",
  "usage": ".meme3 <text1>|<text2>|<text3>",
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
module.exports = __hm.plugin("canvas/meme3", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/meme3.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
      name: 'meme3',
      alias: ['3panel'],
      category: 'image',
      description: 'Bana raha meme 3 panel',
      usage: '.meme3 <text1>|<text2>|<text3>',
      example: '.meme3 Guzra kal maujood hai kya?|Nahi pata chahte hain sleep|Kemaren na lu belom Buy karein',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const input = m.text?.trim() || ''
      const parts = input.split('|').map(s => s.trim())
      
      if (parts.length < 3 || !parts[0] || !parts[1] || !parts[2]) {
          return m.reply(
              `🎭 *ᴍᴇᴍᴇ 3 ᴘᴀɴᴇʟ*\n\n` +
              `> Daalein 3 text ke sath pemisah |\n\n` +
              `> Misaal: \`${m.prefix}meme3 Text1|Text2|Text3\``
          )
      }
      
      const text1 = parts[0]
      const text2 = parts[1]
      const text3 = parts[2]
      
      const apikey = config.zeroApi?.lolhuman
      if (!apikey) {
          return m.reply(`❌ API key lolhuman nahi dikonfigurasi!`)
      }
      
      m.react('🕕')
      
      try {
          await sock.sendMedia(m.chat, `https://api.lolhuman.xyz/api/meme6?apikey=${apikey}&text1=${encodeURIComponent(text1)}&text2=${encodeURIComponent(text2)}&text3=${encodeURIComponent(text3)}`, null, m, {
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

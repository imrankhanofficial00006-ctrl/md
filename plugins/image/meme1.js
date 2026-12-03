// cr: Abdul MD
// canvas/meme1 — ek file: metadata + code feature (gabungan se engine1/plugins/canvas/meme1.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "meme1",
  "command": [
    "meme1",
    "drakememe"
  ],
  "category": "image",
  "desc": "banayein meme drake format",
  "usage": ".meme1 <text1>|<text2>",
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
module.exports = __hm.plugin("canvas/meme1", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/meme1.js'
  const module = { exports: {} }; const exports = module.exports;
  const axios = require('axios')
  const config = require("../../lib/ext/config.js")
  
  const pluginConfig = {
      name: 'meme1',
      alias: ['drakememe'],
      category: 'image',
      description: 'Bana raha meme drake format',
      usage: '.meme1 <text1>|<text2>',
      example: '.meme1 Sleep|Main HP',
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
      
      if (parts.length < 2 || !parts[0] || !parts[1]) {
          return m.reply(
              `🎭 *ᴍᴇᴍᴇ ᴅʀᴀᴋᴇ*\n\n` +
              `> Daalein 2 text ke sath pemisah |\n\n` +
              `> Misaal: \`${m.prefix}meme1 Sleep|Main HP\``
          )
      }
      
      const text1 = parts[0]
      const text2 = parts[1]
      
      const apikey = config.APIkey?.lolhuman
      if (!apikey) {
          return m.reply(`❌ *Ehh~* API key lolhuman nahi dikonfigurasi~ 🥺`)
      }
      
      m.react('🕕')
      
      try {
          await sock.sendMedia(m.chat, `https://api.lolhuman.xyz/api/meme8?apikey=${apikey}&text1=${encodeURIComponent(text1)}&text2=${encodeURIComponent(text2)}`, null, m, {
              type: 'image',
          })
          
          m.react('✅')
          
      } catch (err) {
          m.react('❌')
          m.reply(`❌ *Gomen ne~* ✦\n\n> ${err.message}\n\n_Ai ho chuka koshish karein jo Best lekin nakaam bhi... koshish karein dobara baad mein ya~ 🌸_`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  
  return module.exports
})

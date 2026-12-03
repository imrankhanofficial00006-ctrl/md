// cr: Abdul MD
// talash/animelink — ek file: metadata + code feature (gabungan se engine1/plugins/talash/animelink.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "animelink",
  "command": [
    "animelink"
  ],
  "category": "search",
  "desc": "Handler ke liye link Download anime",
  "usage": "Internal command",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/animelink", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/animelink.js'
  const module = { exports: {} }; const exports = module.exports;
  const config = require("../../lib/ext/config.js")
  
  const pluginConfig = {
      name: 'animelink',
      alias: [],
      category: 'search',
      description: 'Handler ke liye link Download anime',
      usage: 'Internal command',
      example: '',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true,
      isHidden: true
  }
  
  async function handler(m, { sock }) {
      const data = m.text?.trim()
      
      if (!data) {
          return m.reply(`❌ *Ehh~* Data episode ghalat hai~ 🥺`)
      }
      
      try {
          const episodeData = JSON.parse(data)
          const links = episodeData.links || []
          
          if (links.length === 0) {
              return m.reply(`❌ *Ehh~* Nahi maujood hai link download Available~ 🥺`)
          }
          
          let caption = `🎬 *${episodeData.episode}*\n\n`
          caption += `📥 *ʟɪɴᴋ ᴅᴏᴡɴʟᴏᴀᴅ:*\n\n`
          
          for (const quality of links) {
              caption += `📺 *${quality.quality}*\n`
              for (const server of (quality.url || [])) {
                  caption += `> • ${server.server}: ${server.url}\n`
              }
              caption += `\n`
          }
          
          caption += `> _Pilih quality aur server jo diinginkan_`
          
          await m.reply(caption)
          
      } catch (err) {
          return m.reply(`❌ *Gomen ne~* ✦\n\n> ${err.message}\n\n_Ai ho chuka koshish karein jo Best lekin nakaam bhi... koshish karein dobara baad mein ya~ 🌸_`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  
  return module.exports
})

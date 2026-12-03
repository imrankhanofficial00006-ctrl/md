// cr: Abdul MD
// talash/migen — ek file: metadata + code feature (gabungan se engine7/plugins/talash/migen.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "meigen",
  "command": [
    "meigen",
    "meigens"
  ],
  "category": "search",
  "desc": "search karein prompt se Meigen AI",
  "usage": ".meigen <query>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/migen", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/migen.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fetch = __hmDef(require("node-fetch"));
  const pluginConfig = {
      name: 'meigen',
      alias: ['meigens'],
      category: 'search',
      description: 'Talash karein prompt se Meigen AI',
      usage: '.meigen <query>',
      example: '.meigen anime girl',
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
  `🔎 *MEIGEN Talash*
 
 ❌ Daalein Word key
 
 Misaal:
 ${pluginConfig.example}`
          )
      }
  
      await m.react('🕕')
  
      try {
  
          const api =
  `https://www.meigen.ai/api/search?q=${encodeURIComponent(text)}`
  
          const res =
              await fetch(api)
  
          const json =
              await res.json()
  
          if (
              !json.success ||
              !json.data ||
              !json.data.length
          ) {
  
              await m.react('❌')
  
              return m.reply(
                  '❌ Prompt nahi mila'
              )
          }
  
          const data =
              json.data[
                  Math.floor(
                      Math.random() *
                      json.data.length
                  )
              ]
  
          let caption =
  `🔎 *MEIGEN Talash*
  
  ❀ Query: ${text}
  ❀ Author: ${data.author_display_name}
  ❀ Username: @${data.author_username}
  ❀ Model: ${data.model}
  
  📊 *Stats*
  • Likes: ${data.likes}
  • Views: ${data.views}
  • Favorites: ${data.favorites_count}
  
  📝 *Prompt:*
  ${data.text.length > 1500
      ? data.text.slice(0, 1500) + '...'
      : data.text}`
  
          await sock.sendMessage(
              m.chat,
              {
                  image: {
                      url:
                          data.thumbnail_url
                  },
                  caption,
                  mentions: [
                      `${data.author_username}@s.whatsapp.net`
                  ]
              },
              {
                  quoted: m
              }
          )
  
          await m.react('✅')
  
      } catch (err) {
  
          console.error(
              '[MEIGEN ERROR]',
              err
          )
  
          await m.react('❌')
  
          m.reply(
  `❌ *ERROR*
  
  > ${err.message}`
          )
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// talash/mangatoon — ek file: metadata + code feature (gabungan se engine3/plugins/talash/mangatoon.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "mangatoon",
  "command": [
    "mangatoon",
    "mtoon",
    "mangatoonsearch",
    "searchmangatoon"
  ],
  "category": "search",
  "desc": "search karein Comic mein Mangatoon",
  "usage": ".mangatoon <query>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 8,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/mangatoon", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mangatoon.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: 'mangatoon',
      alias: ['mtoon', 'mangatoonsearch', 'searchmangatoon'],
      category: 'search',
      description: 'Talash karein Comic mein Mangatoon',
      usage: '.mangatoon <query>',
      example: '.mangatoon love',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 8,
      energi: 1,
      isEnabled: true
  }
  
  const CUKI_APIKEY = config.APIkey?.cuki || 'cuki-x'
  
  function trimText(text, max = 60) {
      const value = (text || '').replace(/\s+/g, ' ').trim()
      if (!value) return '-'
      if (value.length <= max) return value
      return value.slice(0, max) + '...'
  }
  
  async function fetchMangatoon(query) {
      const { data } = await axios.get(`https://api.cuki.biz.id/api/search/mangatoon?apikey=${encodeURIComponent(CUKI_APIKEY)}&query=${encodeURIComponent(query)}`, {
          timeout: 30000,
          headers: {
              'x-api-key': CUKI_APIKEY,
              'user-agent': 'Mozilla/5.0'
          }
      })
  
      if (!data?.status || !data?.data?.results) {
          throw new Error(data?.message || 'Result Mangatoon nahi mila')
      }
  
      return data.data
  }
  
  async function handler(m, { sock }) {
      const query = m.text?.trim()
  
      if (!query) {
          return m.reply(`📚 *MANGATOON Talash*\n\n> Misaal:\n\`${m.prefix}mangatoon love\``)
      }
  
      m.react('🔍')
  
      try {
          const result = await fetchMangatoon(query)
          const komikGroups = Array.isArray(result.results?.komik) ? result.results.komik : []
          const items = komikGroups.flatMap((entry) => Array.isArray(entry?.items) ? entry.items : []).slice(0, 10)
  
          if (items.length === 0) {
              m.react('❌')
              return m.reply(`❌ Nahi mila Comic Mangatoon ke liye: ${query}`)
          }
  
          let caption = '📚 *MANGATOON SEARCH*\n\n'
          caption += `🔎 *Query:* ${result.query || query}\n`
          caption += `📦 *Total:* ${result.total || items.length}\n`
          caption += `🌐 *Source:* ${result.source || 'mangatoon.mobi'}\n\n`
  
          items.forEach((item, index) => {
              caption += `*${index + 1}.* ${trimText(item.title)}\n`
              caption += `   ├ ${item.link}\n\n`
          })
  
          const cover = items[0]?.image
          if (cover) {
              await sock.sendMedia(m.chat, cover, caption.trim(), m, {
                  type: 'image'
              })
          } else {
              await m.reply(caption.trim())
          }
  
          m.react('✅')
      } catch (error) {
          console.log(error)
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

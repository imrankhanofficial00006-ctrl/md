// cr: Abdul MD
// stalker/robloxplayer — ek file: metadata + code feature (gabungan se engine3/plugins/stalker/robloxplayer.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "robloxplayer",
  "command": [
    "robloxplayer",
    "robloxsearch",
    "searchroblox",
    "robloxfind"
  ],
  "category": "stalker",
  "desc": "Search Roblox player by username",
  "usage": ".robloxplayer <username>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [
      "neoxr"
    ],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/stalker").split('\\').join('/')
module.exports = __hm.plugin("stalker/robloxplayer", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/robloxplayer.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const NEOXR_APIKEY = config.APIkey?.neoxr || ''
  
  const pluginConfig = {
      name: 'robloxplayer',
      alias: ['robloxsearch', 'searchroblox', 'robloxfind'],
      category: 'stalker',
      description: 'Talash Roblox player by username',
      usage: '.robloxplayer <username>',
      example: '.robloxplayer linkmon',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const query = m.text?.trim()
      
      if (!query) {
          return m.reply(
              `🎮 *ʀᴏʙʟᴏx ᴘʟᴀʏᴇʀ sᴇᴀʀᴄʜ*\n\n` +
              `> Daalein username ke liye searched\n\n` +
              `\`${m.prefix}robloxplayer linkmon\``
          )
      }
      
      m.react('🔍')
      
      try {
          const res = await axios.get(`https://api.neoxr.eu/api/roblox-search?q=${encodeURIComponent(query)}&apikey=${NEOXR_APIKEY}`, {
              timeout: 30000
          })
          
          if (!res.data?.status || !res.data?.data?.length) {
              m.react('❌')
              return m.reply(`❌ Nahi mila player ke sath username: ${query}`)
          }
          
          const players = res.data.data.slice(0, 10)
          
          let text = `🎮 *ʀᴏʙʟᴏx ᴘʟᴀʏᴇʀ sᴇᴀʀᴄʜ*\n\n`
          text += `> Query: \`${query}\`\n`
          text += `> Mila: *${players.length}* player\n\n`
          
          players.forEach((player, i) => {
              text += `╭┈┈⬡「 ${i + 1}. *${player.displayName}* 」\n`
              text += `┃ 🆔 ID: \`${player.id}\`\n`
              text += `┃ 👤 Username: \`${player.name}\`\n`
              text += `┃ 📛 Display: *${player.displayName}*\n`
              text += `┃ ✅ Verified: ${player.hasVerifiedBadge ? 'Ya' : 'Nahi'}\n`
              if (player.previousUsernames?.length > 0) {
                  text += `┃ 📜 Previous: ${player.previousUsernames.join(', ')}\n`
              }
              text += `╰┈┈⬡\n\n`
          })
          
          text += `> _Gunakan \`.robloxstalk <username>\` ke liye info detail_`
          
          await m.reply(text)
          m.react('✅')
          
      } catch (err) { globalThis.__haimiyaCatch?.(err);
          console.error('[RobloxPlayer] Error:', err.message)
          m.react('☢')
          return m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

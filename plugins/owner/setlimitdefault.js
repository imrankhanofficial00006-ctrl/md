// cr: Abdul MD
// owner/setlimitdefault — ek file: metadata + code feature (gabungan se engine3/plugins/owner/setlimitdefault.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "setlimitdefault",
  "command": [
    "setlimitdefault",
    "setdefaultlimit",
    "limitdefault"
  ],
  "category": "owner",
  "desc": "Set default limit ke liye user naya",
  "usage": ".setlimitdefault <jumlah>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/setlimitdefault", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setlimitdefault.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const pluginConfig = {
      name: 'setlimitdefault',
      alias: ['setdefaultlimit', 'limitdefault'],
      category: 'owner',
      description: 'Set default limit ke liye user naya',
      usage: '.setlimitdefault <jumlah>',
      example: '.setlimitdefault 50',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const args = m.args || []
      const newLimit = parseInt(args[0])
      
      if (!args[0] || isNaN(newLimit)) {
          const db = getDatabase()
          const currentDefault = db.setting('defaultLimit') || config.limits?.default || 25
          
          return m.reply(
              `📊 *sᴇᴛ ᴅᴇғᴀᴜʟᴛ ʟɪᴍɪᴛ*\n\n` +
              `> Limit default waqt ye: \`${currentDefault}\`\n\n` +
              `*Istemal ka tareeqa:*\n` +
              `> \`${m.prefix}setlimitdefault <jumlah>\`\n\n` +
              `*Contoh:*\n` +
              `> \`${m.prefix}setlimitdefault 50\``
          )
      }
      
      if (newLimit < 1 || newLimit > 1000) {
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Limit zaroori hai darmiyan 1 - 1000`)
      }
      
      const db = getDatabase()
      db.setting('defaultLimit', newLimit)
      
      await m.reply(
          `✅ *ʙᴇʀʜᴀsɪʟ*\n\n` +
          `> Default limit tabdeel kiya gaya ban gaya: \`${newLimit}\`\n` +
          `> User naya hoga mila limit ye`
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

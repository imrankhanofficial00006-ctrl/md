// cr: Abdul MD
// group/resetwelcome — ek file: metadata + code feature (gabungan se engine3/plugins/group/resetwelcome.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "resetwelcome",
  "command": [
    "resetwelcome",
    "delwelcome",
    "clearwelcome"
  ],
  "category": "group",
  "desc": "Reset welcome message ke default",
  "usage": ".resetwelcome",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/resetwelcome", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/resetwelcome.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'resetwelcome',
      alias: ['delwelcome', 'clearwelcome'],
      category: 'group',
      description: 'Reset welcome paigham ke default',
      usage: '.resetwelcome',
      example: '.resetwelcome',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: true,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const groupData = db.getGroup(m.chat)
      
      if (!groupData?.welcomeMsg) {
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Khush aamdeed paigham ho chuka default`)
      }
      
      db.setGroup(m.chat, { welcomeMsg: null })
      
      m.react('✅')
      
      await m.reply(`✅ *ᴡᴇʟᴄᴏᴍᴇ ᴅɪʀᴇsᴇᴛ*\n\n> Wapis ke paigham default`)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

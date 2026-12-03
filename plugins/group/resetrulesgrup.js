// cr: Abdul MD
// group/resetrulesgrup — ek file: metadata + code feature (gabungan se engine3/plugins/group/resetrulesgrup.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "resetrulesgrup",
  "command": [
    "resetrulesgrup",
    "resetgrouprules"
  ],
  "category": "group",
  "desc": "Reset rules Group ke default (admin only)",
  "usage": ".resetrulesgrup",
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
module.exports = __hm.plugin("group/resetrulesgrup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/resetrulesgrup.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'resetrulesgrup',
      alias: ['resetgrouprules'],
      category: 'group',
      description: 'Reset qawaneen group ke default (admin only)',
      usage: '.resetrulesgrup',
      example: '.resetrulesgrup',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: true,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function handler(m) {
      const db = getDatabase()
      
      db.setGroup(m.chat, { groupRules: null })
      
      m.reply(
          `✅ *ɢʀᴜᴘ ʀᴜʟᴇs ᴅɪʀᴇsᴇᴛ*\n` +
          `Qawaneen group kamyab direset ke default!\n` +
          `Type karein \`${m.prefix}rulesgrup\` ke liye dekh raha hai.`
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

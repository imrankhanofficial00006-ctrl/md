// cr: Abdul MD
// group/setrulesgrup — ek file: metadata + code feature (gabungan se engine3/plugins/group/setrulesgrup.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "setrulesgrup",
  "command": [
    "setrulesgrup",
    "setgrouprules",
    "setaturangrup"
  ],
  "category": "group",
  "desc": "Set rules/Rule Group custom (admin only)",
  "usage": ".setrulesgrup <text>",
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
module.exports = __hm.plugin("group/setrulesgrup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setrulesgrup.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'setrulesgrup',
      alias: ['setgrouprules', 'setaturangrup'],
      category: 'group',
      description: 'Set qawaneen/qawaneen group custom (admin only)',
      usage: '.setrulesgrup <text>',
      example: '.setrulesgrup 1. Mat spam\n2. Hormati sesama',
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
      const text = m.text?.trim() || (m.quoted?.body || m.quoted?.text || '')
  
      if (!text) {
          return m.reply(
              `📝 *sᴇᴛ ɢʀᴜᴘ ʀᴜʟᴇs*\n\n` +
              `> Text likhein qawaneen jo naya\n\n` +
              `\`Contoh:\`\n` +
              `\`${m.prefix}setrulesgrup 1. Mat spam
  2. Hormati sesama\``
          )
      }
  
      db.setGroup(m.chat, { groupRules: text })
  
      m.reply(
          `✅ *ɢʀᴜᴘ ʀᴜʟᴇs ᴅɪᴜᴘᴅᴀᴛᴇ*\n\n` +
          `Qawaneen group kamyab tabdeel kiya gaya!\n` +
          `Type karein \`${m.prefix}rulesgrup\` ke liye dekh raha hai.`
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

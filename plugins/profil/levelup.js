// cr: Abdul MD
// user/levelup — ek file: metadata + code feature (gabungan se engine3/plugins/user/levelup.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "levelup",
  "command": [
    "levelup",
    "lvlup",
    "levelnotif"
  ],
  "category": "profil",
  "desc": "Toggle Notification level up",
  "usage": ".levelup <on/off>",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/user").split('\\').join('/')
module.exports = __hm.plugin("user/levelup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/levelup.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'levelup',
      alias: ['lvlup', 'levelnotif'],
      category: 'profil',
      description: 'Toggle Notification level up',
      usage: '.levelup <on/off>',
      example: '.levelup on',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function handler(m, { sock }) {
      const db = getDatabase()
      const user = db.getUser(m.sender)
      const args = m.args || []
      const sub = args[0]?.toLowerCase()
      
      if (!user.settings) user.settings = {}
      
      if (sub === 'on') {
          user.settings.levelupNotif = true
          db.save()
          return m.reply(
              `✅ *ʟᴇᴠᴇʟ ᴜᴘ ɴᴏᴛɪꜰ*\n\n` +
              `> Status: *ON* ✅\n` +
              `> Aap hoga received Notification waqt up level!`
          )
      }
      
      if (sub === 'off') {
          user.settings.levelupNotif = false
          db.save()
          return m.reply(
              `❌ *ʟᴇᴠᴇʟ ᴜᴘ ɴᴏᴛɪꜰ*\n\n` +
              `> Status: *OFF* ❌\n` +
              `> Notification level up disabled.`
          )
      }
      
      const status = user.settings.levelupNotif !== false ? 'ON ✅' : 'OFF ❌'
      return m.reply(
          `🔔 *ʟᴇᴠᴇʟ ᴜᴘ ɴᴏᴛɪꜰ*\n\n` +
          `> Status waqt ye: *${status}*\n\n` +
          `╭┈┈⬡「 📋 *ᴜsᴀɢᴇ* 」\n` +
          `┃ > \`.levelup on\` - On karein\n` +
          `┃ > \`.levelup off\` - Off karein\n` +
          `╰┈┈┈┈┈┈┈┈⬡`
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

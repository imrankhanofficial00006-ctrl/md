// cr: Abdul MD
// owner/cmdvn — ek file: metadata + code feature (gabungan se engine3/plugins/owner/cmdvn.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "cmdvn",
  "command": [
    "cmdvn",
    "voicecommand",
    "vncmd"
  ],
  "category": "owner",
  "desc": "Enable karein command via voice note",
  "usage": ".cmdvn <on/off>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/cmdvn", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cmdvn.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'cmdvn',
      alias: ['voicecommand', 'vncmd'],
      category: 'owner',
      description: 'On karein command via awaz note',
      usage: '.cmdvn <on/off>',
      example: '.cmdvn on',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  function handler(m) {
      const db = getDatabase()
      const args = m.args || []
      const subCmd = args[0]?.toLowerCase()
  
      const current = db.setting('cmdVn') || false
  
      if (!subCmd || subCmd === 'status') {
          const status = current ? '✅ ON' : '❌ OFF'
          return m.reply(
              `🎤 *ᴄᴍᴅ ᴠᴏɪᴄᴇ ɴᴏᴛᴇ*\n\n` +
              `> Status: *${status}*\n\n` +
              `> \`${m.prefix}cmdvn on\` — Command via VN\n` +
              `> \`${m.prefix}cmdvn off\` — Command via text (default)\n\n` +
              `> Waqt ON, bhejein VN contains naam command\n` +
              `> Misaal: VN "menu" → trigger .menu`
          )
      }
  
      if (subCmd === 'on') {
          db.setting('cmdVn', true)
          return m.reply(
              `✅ *ᴄᴍᴅ ᴠɴ ᴀᴋᴛɪꜰ*\n\n` +
              `> Bhejein awaz note contains naam command\n` +
              `> Bot hoga transkrip aur run karein automatic\n` +
              `> Misaal: VN "menu" → trigger .menu`
          )
      }
  
      if (subCmd === 'off') {
          db.setting('cmdVn', false)
          return m.reply(`❌ CMD VN *disabled*. Command via text normal.`)
      }
  
      return m.reply(`❌ Istemal karein \`${m.prefix}cmdvn on\` ya \`${m.prefix}cmdvn off\``)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

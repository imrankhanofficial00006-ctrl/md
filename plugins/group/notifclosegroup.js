// cr: Abdul MD
// group/notifclosegroup — ek file: metadata + code feature (gabungan se engine3/plugins/group/notifclosegroup.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "notifclosegroup",
  "command": [
    "notifclosegroup",
    "notifclose"
  ],
  "category": "group",
  "desc": "Toggle Notification waqt Group closed",
  "usage": ".notifclosegroup on/off",
  "owner": false,
  "group": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/notifclosegroup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/notifclosegroup.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'notifclosegroup',
      alias: ['notifclose'],
      category: 'group',
      description: 'Toggle Notification waqt group closed',
      usage: '.notifclosegroup on/off',
      example: '.notifclosegroup on',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function handler(m, { sock, db }) {
      if (!m.isAdmin && !m.isOwner) {
          return m.reply(`❌ Sirf admin group jo sakta hai use kar raha hai feature ye`)
      }
      
      const args = m.args[0]?.toLowerCase()
      const group = db.getGroup(m.chat) || {}
      
      if (!['on', 'off'].includes(args)) {
          const status = group.notifCloseGroup === true ? '✅ Active' : '❌ Inactive'
          return m.reply(`🔒 *ɴᴏᴛɪꜰ ᴄʟᴏsᴇ ɢʀᴏᴜᴘ*\n\n> Status: ${status}\n\n*Penggunaan:*\n\`${m.prefix}notifclosegroup on\` - On karein\n\`${m.prefix}notifclosegroup off\` - Off karein`)
      }
      
      if (args === 'on') {
          group.notifCloseGroup = true
          db.setGroup(m.chat, group)
          return m.reply(`✅ *ɴᴏᴛɪꜰ ᴄʟᴏsᴇ ɢʀᴏᴜᴘ ᴅɪᴀᴋᴛɪꜰᴋᴀɴ*`)
      }
      
      if (args === 'off') {
          group.notifCloseGroup = false
          db.setGroup(m.chat, group)
          return m.reply(`❌ *ɴᴏᴛɪꜰ ᴄʟᴏsᴇ ɢʀᴏᴜᴘ ᴅɪɴᴏɴᴀᴋᴛɪꜰᴋᴀɴ*`)
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

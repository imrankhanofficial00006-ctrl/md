// cr: Abdul MD
// group/notifopengroup — ek file: metadata + code feature (gabungan se engine3/plugins/group/notifopengroup.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "notifopengroup",
  "command": [
    "notifopengroup",
    "notifopen"
  ],
  "category": "group",
  "desc": "Toggle Notification waqt Group opened",
  "usage": ".notifopengroup on/off",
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
module.exports = __hm.plugin("group/notifopengroup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/notifopengroup.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'notifopengroup',
      alias: ['notifopen'],
      category: 'group',
      description: 'Toggle Notification waqt group opened',
      usage: '.notifopengroup on/off',
      example: '.notifopengroup on',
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
          const status = group.notifOpenGroup === true ? '✅ Active' : '❌ Inactive'
          return m.reply(`🔓 *ɴᴏᴛɪꜰ ᴏᴘᴇɴ ɢʀᴏᴜᴘ*\n\n> Status: ${status}\n\n*Penggunaan:*\n\`${m.prefix}notifopengroup on\` - On karein\n\`${m.prefix}notifopengroup off\` - Off karein`)
      }
      
      if (args === 'on') {
          group.notifOpenGroup = true
          db.setGroup(m.chat, group)
          return m.reply(`✅ *ɴᴏᴛɪꜰ ᴏᴘᴇɴ ɢʀᴏᴜᴘ ᴅɪᴀᴋᴛɪꜰᴋᴀɴ*`)
      }
      
      if (args === 'off') {
          group.notifOpenGroup = false
          db.setGroup(m.chat, group)
          return m.reply(`❌ *ɴᴏᴛɪꜰ ᴏᴘᴇɴ ɢʀᴏᴜᴘ ᴅɪɴᴏɴᴀᴋᴛɪꜰᴋᴀɴ*`)
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

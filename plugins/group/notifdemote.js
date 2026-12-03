// cr: Abdul MD
// group/notifdemote — ek file: metadata + code feature (gabungan se engine3/plugins/group/notifdemote.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "notifdemote",
  "command": [
    "notifdemote"
  ],
  "category": "group",
  "desc": "Toggle Notification waqt maujood hai jo dicopot se admin",
  "usage": ".notifdemote on/off",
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
module.exports = __hm.plugin("group/notifdemote", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/notifdemote.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'notifdemote',
      alias: [],
      category: 'group',
      description: 'Toggle Notification waqt maujood hai jo dicopot se admin',
      usage: '.notifdemote on/off',
      example: '.notifdemote on',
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
          const status = group.notifDemote === true ? '✅ Active' : '❌ Inactive'
          return m.reply(`👤 *ɴᴏᴛɪꜰ ᴅᴇᴍᴏᴛᴇ*\n\n> Status: ${status}\n\n*Penggunaan:*\n\`${m.prefix}notifdemote on\` - On karein\n\`${m.prefix}notifdemote off\` - Off karein`)
      }
      
      if (args === 'on') {
          group.notifDemote = true
          db.setGroup(m.chat, group)
          return m.reply(`✅ *ɴᴏᴛɪꜰ ᴅᴇᴍᴏᴛᴇ ᴅɪᴀᴋᴛɪꜰᴋᴀɴ*`)
      }
      
      if (args === 'off') {
          group.notifDemote = false
          db.setGroup(m.chat, group)
          return m.reply(`❌ *ɴᴏᴛɪꜰ ᴅᴇᴍᴏᴛᴇ ᴅɪɴᴏɴᴀᴋᴛɪꜰᴋᴀɴ*`)
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

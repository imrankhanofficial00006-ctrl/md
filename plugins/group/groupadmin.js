// cr: Abdul MD
// group/groupadmin — ek file: metadata + code feature (gabungan se engine1/plugins/group/groupadmin.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "groupadmin",
  "command": [
    "groupadmin",
    "gadmin",
    "adminlock",
    "onlygroupadmin"
  ],
  "category": "group",
  "desc": "Batasi Access bot sirf ke liye admin (per Group)",
  "usage": ".groupadmin on/off",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/groupadmin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/groupadmin.js'
  const module = { exports: {} }; const exports = module.exports;
  const { getDatabase } = require("../../lib/ext/src/lib/database.js")
  
  const pluginConfig = {
      name: 'groupadmin',
      alias: ['gadmin', 'adminlock', 'onlygroupadmin'],
      category: 'group',
      description: 'Batasi Access bot sirf ke liye admin (per group)',
      usage: '.groupadmin on/off',
      example: '.groupadmin on',
      isOwner: false,
      isAdmin: true,
      isGroup: true,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const db = getDatabase()
      const args = m.args || []
      const cmd = args[0]?.toLowerCase()
  
      const groupData = db.getGroup(m.chat) || {}
      const current = groupData.groupAdmin || false
  
      // 🌸 STATUS
      if (!cmd) {
          return m.reply(
  `🔒 *ɢʀᴏᴜᴘᴀᴅᴍɪɴ*
  
  > Status: ${current ? '✅ Active' : '❌ Inactive'}
 
 *Access waqt on:*
 ✔️ Admin group
 ✔️ Bot Owner
 ❌ Member normal
 
 *Istemal karein:*
 > .groupadmin on
  > .groupadmin off`
          )
      }
  
      // 🌸 ON
      if (cmd === 'on') {
          if (current) return m.reply('⚠️ *Eh eh~* Pehle se chalu hai hai~ 🌸')
  
          db.setGroup(m.chat, { groupAdmin: true })
          m.react('🔒')
  
          return m.reply(
  `🔒 *ɢʀᴏᴜᴘᴀᴅᴍɪɴ ᴀᴋᴛɪꜰ*
 
 ╭┈┈⬡「 🔐 *ᴀᴋsᴇs* 」
 ┃ ✅ Admin group
 ┃ ✅ Bot Owner
 ┃ ❌ Member normal
 ╰┈┈⬡`
          )
      }
  
      // 🌸 OFF
      if (cmd === 'off') {
          if (!current) return m.reply('⚠️ *Eh eh~* Pehle se band hai~ 🌸')
  
          db.setGroup(m.chat, { groupAdmin: false })
          m.react('🔓')
  
          return m.reply(
  `🔓 *ɢʀᴏᴜᴘᴀᴅᴍɪɴ ɴᴏɴᴀᴋᴛɪꜰ*
  
  > Sab member sakta hai istemal karein bot`
          )
      }
  
      return m.reply('❌ *Ehh~* Istemal karein: on / off~ 🥺')
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})

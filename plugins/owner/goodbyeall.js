// cr: Abdul MD
// owner/goodbyeall — ek file: metadata + code feature (gabungan se engine3/plugins/owner/goodbyeall.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "goodbyeall",
  "command": [
    "goodbyeall",
    "gball",
    "globalgoodbye",
    "leaveall"
  ],
  "category": "owner",
  "desc": "Enable karein/disable karein goodbye mein tamam Group",
  "usage": ".goodbyeall <on/off>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/goodbyeall", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/goodbyeall.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'goodbyeall',
      alias: ['gball', 'globalgoodbye', 'leaveall'],
      category: 'owner',
      description: 'On karein/off karein goodbye di sab group',
      usage: '.goodbyeall <on/off>',
      example: '.goodbyeall on',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const args = m.args || []
      const action = args[0]?.toLowerCase()
      
      if (!action || !['on', 'off'].includes(action)) {
          return m.reply(
              `👋 *ɢᴏᴏᴅʙʏᴇ ɢʟᴏʙᴀʟ*\n\n` +
              `> On karein/off karein goodbye di Sab group sekaligus\n\n` +
              `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
              `┃ ${m.prefix}goodbyeall on\n` +
              `┃ ${m.prefix}goodbyeall off\n` +
              `╰┈┈┈┈┈┈┈┈⬡`
          )
      }
      
      await m.react('🕕')
      
      try {
          const groups = await sock.groupFetchAllParticipating()
          const groupIds = Object.keys(groups)
          const status = action === 'on'
          let count = 0
          
          for (const groupId of groupIds) {
              db.setGroup(groupId, { leave: status })
              count++
          }
          
          await m.react('✅')
          
          if (status) {
              return m.reply(
                  `✅ *ɢᴏᴏᴅʙʏᴇ ɢʟᴏʙᴀʟ ᴏɴ*\n\n` +
                  `╭┈┈⬡「 📊 *ʀᴇsᴜʟᴛ* 」\n` +
                  `┃ 🌐 Total Group: *${count}*\n` +
                  `┃ ✅ Khuda hafiz: *On*\n` +
                  `╰┈┈┈┈┈┈┈┈⬡\n\n` +
                  `> Member jo bahir niklein hoga bheja gaya paigham perpisahan!`
              )
          } else {
              return m.reply(
                  `❌ *ɢᴏᴏᴅʙʏᴇ ɢʟᴏʙᴀʟ ᴏꜰꜰ*\n\n` +
                  `╭┈┈⬡「 📊 *ʀᴇsᴜʟᴛ* 」\n` +
                  `┃ 🌐 Total Group: *${count}*\n` +
                  `┃ ❌ Khuda hafiz: *Off*\n` +
                  `╰┈┈┈┈┈┈┈┈⬡\n\n` +
                  `> Khuda hafiz disabled mein sab group.`
              )
          }
      } catch (error) {
          console.error('[Khuda hafizAll] Error:', error.message)
          await m.react('☢')
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

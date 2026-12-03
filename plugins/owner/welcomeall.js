// cr: Abdul MD
// owner/welcomeall — ek file: metadata + code feature (gabungan se engine3/plugins/owner/welcomeall.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "welcomeall",
  "command": [
    "welcomeall",
    "wcall",
    "globalwelcome"
  ],
  "category": "owner",
  "desc": "Enable karein/disable karein welcome mein tamam Group",
  "usage": ".welcomeall <on/off>",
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
module.exports = __hm.plugin("owner/welcomeall", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/welcomeall.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'welcomeall',
      alias: ['wcall', 'globalwelcome'],
      category: 'owner',
      description: 'On karein/off karein welcome di sab group',
      usage: '.welcomeall <on/off>',
      example: '.welcomeall on',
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
              `👋 *ᴡᴇʟᴄᴏᴍᴇ ɢʟᴏʙᴀʟ*\n\n` +
              `> On karein/off karein welcome di Sab group sekaligus\n\n` +
              `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
              `┃ ${m.prefix}welcomeall on\n` +
              `┃ ${m.prefix}welcomeall off\n` +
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
              db.setGroup(groupId, { welcome: status })
              count++
          }
          
          await m.react('✅')
          
          if (status) {
              return m.reply(
                  `✅ *ᴡᴇʟᴄᴏᴍᴇ ɢʟᴏʙᴀʟ ᴏɴ*\n\n` +
                  `╭┈┈⬡「 📊 *ʀᴇsᴜʟᴛ* 」\n` +
                  `┃ 🌐 Total Group: *${count}*\n` +
                  `┃ ✅ Khush aamdeed: *On*\n` +
                  `╰┈┈┈┈┈┈┈┈⬡\n\n` +
                  `> Sab member naya hoga disambut automatic!`
              )
          } else {
              return m.reply(
                  `❌ *ᴡᴇʟᴄᴏᴍᴇ ɢʟᴏʙᴀʟ ᴏꜰꜰ*\n\n` +
                  `╭┈┈⬡「 📊 *ʀᴇsᴜʟᴛ* 」\n` +
                  `┃ 🌐 Total Group: *${count}*\n` +
                  `┃ ❌ Khush aamdeed: *Off*\n` +
                  `╰┈┈┈┈┈┈┈┈⬡\n\n` +
                  `> Khush aamdeed disabled mein sab group.`
              )
          }
      } catch (error) {
          console.error('[Khush aamdeedAll] Error:', error.message)
          await m.react('☢')
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// owner/onlyadmin — ek file: metadata + code feature (gabungan se engine3/plugins/owner/onlyadmin.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "onlyadmin",
  "command": [
    "onlyadmin",
    "selfadmin",
    "publicadmin"
  ],
  "category": "owner",
  "desc": "sirf admin Group jo sakta Access command bot",
  "usage": ".onlyadmin on/off",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/onlyadmin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/onlyadmin.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'onlyadmin',
      alias: ['selfadmin', 'publicadmin', 'adminonly'],
      category: 'owner',
      description: 'Sirf admin group jo sakta hai Access command bot',
      usage: '.onlyadmin on/off',
      example: '.onlyadmin on',
      isOwner: true,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const db = getDatabase()
      const args = m.args[0]?.toLowerCase()
      const cmd = m.command.toLowerCase()
      const current = db.setting('onlyAdmin') || false
  
      if (cmd === 'selfadmin') {
          if (current) {
              db.setting('onlyAdmin', false)
              await m.react('❌')
              return m.reply('❌ *ᴏɴʟʏᴀᴅᴍɪɴ ɴᴏɴᴀᴋᴛɪꜰ*\n\n> Bot sakta diakses tamam log')
          }
          db.setting('onlyAdmin', true)
          db.setting('selfAdmin', false)
          db.setting('publicAdmin', false)
          await m.react('✅')
          return m.reply(
              '✅ *ᴏɴʟʏᴀᴅᴍɪɴ ᴀᴋᴛɪꜰ*\n\n' +
              '╭┈┈⬡「 🔒 *ᴀᴋsᴇs* 」\n' +
              '┃ ✅ Group Admin\n' +
              '┃ ✅ Bot Owner\n' +
              '┃ ❌ Member normal\n' +
              '╰┈┈⬡\n\n' +
              '> Use karein `.onlyadmin off` disable karne ke liye'
          )
      }
  
      if (cmd === 'publicadmin') {
          if (current) {
              db.setting('onlyAdmin', false)
              await m.react('❌')
              return m.reply('❌ *ᴏɴʟʏᴀᴅᴍɪɴ ɴᴏɴᴀᴋᴛɪꜰ*\n\n> Bot sakta diakses tamam log')
          }
          db.setting('onlyAdmin', true)
          db.setting('selfAdmin', false)
          db.setting('publicAdmin', false)
          await m.react('✅')
          return m.reply(
              '✅ *ᴏɴʟʏᴀᴅᴍɪɴ ᴀᴋᴛɪꜰ*\n\n' +
              '╭┈┈⬡「 🔒 *ᴀᴋsᴇs* 」\n' +
              '┃ ✅ Group Admin\n' +
              '┃ ✅ Bot Owner\n' +
              '┃ ✅ Private chat (tamam)\n' +
              '┃ ❌ Member normal Group mein\n' +
              '╰┈┈⬡\n\n' +
              '> Use karein `.onlyadmin off` disable karne ke liye'
          )
      }
  
      if (!args || args === 'status') {
          return m.reply(
              `🔒 *ᴏɴʟʏᴀᴅᴍɪɴ*\n\n` +
              `> Status: ${current ? '✅ Active' : '❌ Inactive'}\n\n` +
              `*Penggunaan:*\n` +
              `> \`.onlyadmin on\` — On karein\n` +
              `> \`.onlyadmin off\` — Off karein\n\n` +
              `_Hanya admin group, owner, aur private chat jo sakta hai Access bot_`
          )
      }
  
      if (args === 'on') {
          if (current) return m.reply('⚠️ OnlyAdmin ho chuka on.')
          db.setting('onlyAdmin', true)
          db.setting('selfAdmin', false)
          db.setting('publicAdmin', false)
          await m.react('✅')
          return m.reply(
              '✅ *ᴏɴʟʏᴀᴅᴍɪɴ ᴀᴋᴛɪꜰ*\n\n' +
              '╭┈┈⬡「 🔒 *ᴀᴋsᴇs* 」\n' +
              '┃ ✅ Group Admin\n' +
              '┃ ✅ Bot Owner\n' +
              '┃ ✅ Private chat (tamam)\n' +
              '┃ ❌ Member normal Group mein\n' +
              '╰┈┈⬡'
          )
      }
  
      if (args === 'off') {
          if (!current) return m.reply('⚠️ OnlyAdmin ho chuka off.')
          db.setting('onlyAdmin', false)
          await m.react('❌')
          return m.reply('❌ *ᴏɴʟʏᴀᴅᴍɪɴ ɴᴏɴᴀᴋᴛɪꜰ*\n\n> Bot sakta diakses tamam log')
      }
  
      return m.reply('❌ Argumen ghalat hai. Istemal karein: `on` ya `off`')
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

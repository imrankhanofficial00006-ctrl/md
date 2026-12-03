// cr: Abdul MD
// owner/aktifaudiomenu — ek file: metadata + code feature (gabungan se engine3/plugins/owner/aktifaudiomenu.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "aktifaudiomenu",
  "command": [
    "aktifaudiomenu",
    "audiomenu",
    "setaudiomenu",
    "toggleaudiomenu"
  ],
  "category": "owner",
  "desc": "Toggle audio waqt show kar raha hai menu",
  "usage": ".aktifaudiomenu ya/nahi",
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
module.exports = __hm.plugin("owner/aktifaudiomenu", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/aktifaudiomenu.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'aktifaudiomenu',
      alias: ['audiomenu', 'setaudiomenu', 'toggleaudiomenu'],
      category: 'owner',
      description: 'Toggle audio waqt show kar raha hai menu',
      usage: '.aktifaudiomenu ya/nahi',
      example: '.aktifaudiomenu ya',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock, db }) {
      const args = m.args || []
      const option = args[0]?.toLowerCase()
  
      const current = db.setting('audioMenu') !== false
  
      if (!option) {
          return m.reply(
              `🔊 *ᴀᴜᴅɪᴏ ᴍᴇɴᴜ sᴇᴛᴛɪɴɢ*\n\n` +
              `> Status: *${current ? '✅ Active' : '❌ Inactive'}*\n\n` +
              `*Istemal ka tareeqa:*\n` +
              `> \`${m.prefix}aktifaudiomenu ya\` - On karein audio\n` +
              `> \`${m.prefix}aktifaudiomenu nahi\` - Off karein audio`
          )
      }
  
      if (option === 'ya' || option === 'on' || option === '1' || option === 'aktif') {
          if (current) {
              return m.reply(`⚠️ Audio menu ho chuka on!`)
          }
          db.setting('audioMenu', true)
          await db.save()
          await m.react('✅')
          return m.reply(`✅ Audio menu *enabled*!\n\n> Abhi jab maujood hai jo type karein \`.menu\`, audio hoga appeared.`)
      }
  
      if (option === 'gak' || option === 'off' || option === '0' || option === 'nonaktif') {
          if (!current) {
              return m.reply(`⚠️ Audio menu ho chuka off!`)
          }
          db.setting('audioMenu', false)
          await db.save()
          await m.react('✅')
          return m.reply(`❌ Audio menu *disabled*!\n\n> Abhi \`.menu\` nahi hoga maujood hai audio.`)
      }
  
      return m.reply(`❌ Option ghalat hai!\n\nUse karein: \`ya\` ya \`nahi\``)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// owner/dellalluser — ek file: metadata + code feature (gabungan se engine7/plugins/owner/dellalluser.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "deluserall",
  "command": [
    "deluserall",
    "deletealluser",
    "hapussemua",
    "delalluser",
    "resetuser",
    "clearuser"
  ],
  "category": "owner",
  "desc": "delete karein tamam user se database (SEEDHA delete karein)",
  "usage": ".deluserall",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/dellalluser", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/dellalluser.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
      name: 'deluserall',
      alias: ['deletealluser', 'hapussemua', 'delalluser', 'resetuser', 'clearuser'],
      category: 'owner',
      description: 'Delete karein Sab user se database (SEEDHA Delete karein)',
      usage: '.deluserall',
      example: '.deluserall',
      isOwner: true,
      cooldown: 10,
      isEnabled: true
  }
  
  async function handler(m) {
      const db = getDatabase()
      
      const users = Object.entries(db.data.users || {})
      
      if (users.length === 0) {
          return m.reply(`❌ *Nahi maujood hai user database mein*\n\n> Database user ho chuka khali, Darling~`)
      }
  
      const totalUsers = users.length
      let totalKoin = 0
      let totalEnergi = 0
      let totalExp = 0
  
      for (const [jid, user] of users) {
          totalKoin += user.koin || 0
          totalEnergi += user.energi || 0
          totalExp += user.exp || 0
      }
  
      // SEEDHA Delete karein Sab
      db.data.users = {}
      db.save()
  
      let txt = `╭━━━〔 💀 *Abdul MD ᴍᴀꜱꜱ ᴅᴇʟᴇᴛᴇ* 💀 〕━━━⬣
 │
 │ ✅ *Sab USER Kamyab Delete kiya gaya!*
 │
 │ 📊 *ꜱᴛᴀᴛɪꜱᴛɪᴋ*
 │ ├ 👥 User Deleted : *${totalUsers}*
 │ ├ 💰 Total Coins : *${totalKoin.toLocaleString('id-ID')}*
  │  ├ ⚡ Total Taqat  : *${totalEnergi.toLocaleString('id-ID')}*
  │  └ 📈 Total Exp     : *${totalExp.toLocaleString('id-ID')}*
 │
 │ 🩸 *Darling, database user abhi khali.*
 │ 🩸 *Sab data ho chuka lenyap...*
 │
 │ 💀 *Type karein .list ke liye registrasi repeat*
 │
 ╰━━━━━━━━━━━━━━━━━━━━━━━⬣`
  
      await m.reply(txt)
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

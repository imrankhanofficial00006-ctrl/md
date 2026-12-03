// cr: Abdul MD
// stalker/daftartt — ek file: metadata + code feature (gabungan se engine7/plugins/stalker/daftartt.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "daftartiktok",
  "command": [
    "daftartiktok",
    "daftartt",
    "regtt"
  ],
  "category": "stalker",
  "desc": "Mendaftarkan username TikTok database mein user",
  "usage": ".daftartt <username>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/stalker").split('\\').join('/')
module.exports = __hm.plugin("stalker/daftartt", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/daftartt.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'daftartiktok',
      alias: ['daftartt', 'regtt'],
      category: 'stalker',
      description: 'Mendaftarkan username TikTok database mein user',
      usage: '.daftartt <username>',
      example: '.daftartt faizprst7',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { args, usedPrefix, sock }) {
      let user = global.db.data.users[m.sender]
      if (!user) return m.reply('❌ Data user nahi mila!')
  
      // ===== INIT DATA =====
      if (!user.tiktok) {
          user.tiktok = {
              username: null,
              registered: false
          }
      }
  
      let username = args[0]
  
      if (!username) {
          return m.reply(`❌ Daalein username TikTok!\n\nMisaal:\n${usedPrefix}daftartt faizprst7`)
      }
  
      // bersihin @ agar maujood hai
      username = username.replace('@', '').trim()
  
      // validasi simple
      if (username.length < 2) {
          return m.reply('❌ Username ghalat hai!')
      }
  
      // save karein
      user.tiktok.username = username
      user.tiktok.registered = true
  
      m.reply(`
  ✅ *Kamyab List TIKTOK*
  
  👤 Username: @${username}
 
 Abhi aap sakta hai check karein Account ke sath:
 ${usedPrefix}cekakuntt
  `)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

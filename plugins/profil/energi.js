// cr: Abdul MD
// user/taqat — ek file: metadata + code feature (gabungan se engine3/plugins/user/taqat.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "Energy",
  "command": [
    "energi",
    "myenergi",
    "limit",
    "ceklimit"
  ],
  "category": "profil",
  "desc": "check karein Energy user",
  "usage": ".energi [@user]",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/user").split('\\').join('/')
module.exports = __hm.plugin("user/energi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/energi.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const pluginConfig = {
      name: 'energi',
      alias: ['cekenergi', 'myenergi', 'energy', 'limit', 'ceklimit'],
      category: 'profil',
      description: 'Check karein taqat user',
      usage: '.taqat [@user]',
      example: '.energi',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  function formatNumber(num) {
      if (num === -1) return '∞ Unlimited'
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      
      let targetJid = m.sender
      let targetName = m.pushName || 'Aap'
      
      if (m.quoted) {
          targetJid = m.quoted.sender
          targetName = m.quoted.pushName || targetJid.split('@')[0]
      } else if (m.mentionedJid?.length) {
          targetJid = m.mentionedJid[0]
          targetName = targetJid.split('@')[0]
      }
      
      const user = db.getUser(targetJid) || db.setUser(targetJid)
      const isOwner = config.owner?.number?.includes(targetJid.replace(/[^0-9]/g, '')) || config.isOwner?.(targetJid)
  
      const dbToggle = db.setting('Energy')
      const energiEnabled = dbToggle !== undefined ? dbToggle : (config.energi?.enabled !== false)
  
      let finalEnergi
      if (!energiEnabled || isOwner) {
          finalEnergi = -1
      } else if (user.isPremium) {
          finalEnergi = user.energi ?? config.energi?.premium ?? 100
      } else {
          finalEnergi = user.energi ?? config.energi?.default ?? 25
      }
  
      const isUnlimited = finalEnergi === -1
      const energiDisplay = formatNumber(finalEnergi)
      
      const isSelf = targetJid === m.sender
      
      let userStatus = 'Free'
      if (isOwner) userStatus = 'Owner'
      else if (user.isPremium) userStatus = 'Premium'
      if (!energiEnabled) userStatus += ' (Energy OFF)'
      
      let text = `*〔 ⚡ Taqat INFO 〕*\n\n`
  
  text += `*〔 👤 User 〕* ${targetName}\n`
  text += `*〔 ⚡ Taqat 〕* ${energiDisplay}\n`
  text += `*〔 💎 Status 〕* ${userStatus}\n\n`
      
      if (!energiEnabled) {
          text += `🔌 System taqat disabled — sab command Free`
      } else if (isSelf && !isUnlimited && finalEnergi < 10) {
          text += `⚠️ Taqat taqreeban khatam!\n`
          text += `Istemal karein \`.buyenergi\` ke liye khareedein`
      } else if (isUnlimited) {
          text += `✨ Taqat unlimited on!`
      }
      
      await m.reply(text)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

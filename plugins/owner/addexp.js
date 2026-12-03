// cr: Abdul MD
// owner/addexp — ek file: metadata + code feature (gabungan se engine3/plugins/owner/addexp.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "addexp",
  "command": [
    "addexp",
    "tambahexp",
    "giveexp",
    "addxp"
  ],
  "category": "owner",
  "desc": "add karein exp user (max 9 Miliar)",
  "usage": ".addexp <jumlah> @user",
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
module.exports = __hm.plugin("owner/addexp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addexp.js'
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const levelHelper = __hmNs(require("../../lib/ext/src/lib/haimiya-level.js"));
  const pluginConfig = {
      name: 'addexp',
      alias: ['tambahexp', 'giveexp', 'addxp'],
      category: 'owner',
      description: 'Add karein exp user (max 9 Miliar)',
      usage: '.addexp <jumlah> @user',
      example: '.addexp 10000 @user',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  const MAX_EXP = 9000000000
  
  function formatNumber(num) {
      if (num >= 1000000000) return (num / 1000000000).toFixed(2) + 'B'
      if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M'
      if (num >= 1000) return (num / 1000).toFixed(2) + 'K'
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }
  
  function extractTarget(m) {
      if (m.quoted) return m.quoted.sender
      if (m.mentionedJid?.length) return m.mentionedJid[0]
      return null
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const args = m.args
      
      const numArg = args.find(a => !isNaN(a) && !a.startsWith('@'))
      let amount = parseInt(numArg) || 0
      
      let targetJid = await extractTarget(m)
      
      if (!targetJid && amount > 0) {
          targetJid = m.sender
      }
      
      if (!targetJid || amount <= 0) {
          return m.reply(
              `⭐ *ᴀᴅᴅ ᴇxᴘ*\n\n` +
              `> \`.addexp <jumlah>\` - ke diri khud\n` +
              `> \`.addexp <jumlah> @user\` - ke user\n` +
              `> Max: 9.000.000.000 (9B)\n\n` +
              `\`Misaal: ${m.prefix}addexp 10000\``
          )
      }
      
      if (amount <= 0) {
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Amount exp zaroori hai zyada se 0`)
      }
      
      if (amount > MAX_EXP) {
          amount = MAX_EXP
      }
      
      const user = db.getUser(targetJid) || db.setUser(targetJid)
   
      await levelHelper.addExpWithLevelCheck(sock, m, db, user, amount)
      
      await m.react('✅')
      
      await m.reply(
          `✅ Kamyab add kar raha hai exp *${formatNumber(amount)}* ke *@${targetJid.split('@')[0]}*`,
          { mentions: [targetJid] }
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

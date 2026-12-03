// cr: Abdul MD
// clan/clanceckin — ek file: metadata + code feature (gabungan se engine7/plugins/clan/clanceckin.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "clancheckin",
  "command": [
    "clancheckin",
    "checkin",
    "dailyclan"
  ],
  "category": "rpg",
  "desc": "Checkin Daily ke liye mila XP clan",
  "usage": ".clancheckin",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 86400,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/clan").split('\\').join('/')
module.exports = __hm.plugin("clan/clanceckin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/clanceckin.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'clancheckin',
      alias: ['checkin', 'dailyclan'],
      category: 'rpg',
      description: 'Checkin Daily ke liye mila XP clan',
      usage: '.clancheckin',
      example: '.clancheckin',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 86400,
      energi: 0,
      isEnabled: true
  }
  
  const BASE_XP = 100
  const STREAK_BONUS = 25
  
  async function handler(m) {
      const db = getDatabase()
      const user = db.getUser(m.sender)
      
      if (!user.clanId) {
          return m.reply(`❌ Aap abhi nahi ke paas hai clan!\n> Banayein clan ke sath *.clancreate*`)
      }
      
      const clan = db.db.data.clans[user.clanId]
      if (!clan) {
          return m.reply(`❌ Clan nahi mila!`)
      }
      
      const today = new Date().toDateString()
      if (!clan.checkins) clan.checkins = {}
      if (!clan.memberXP) clan.memberXP = {}
      
      if (clan.checkins[m.sender] === today) {
          return m.reply(`✅ Aap ho chuka checkin din ye!\n> Wapis kal ke liye sakta hai XP dobara!`)
      }
      
      let streak = clan.checkinStreak?.[m.sender] || 0
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const lastCheckin = clan.lastCheckin?.[m.sender]
      
      if (lastCheckin === yesterday.toDateString()) {
          streak++
      } else {
          streak = 1
      }
      
      const bonusXP = streak * STREAK_BONUS
      const totalXP = BASE_XP + bonusXP
      
      if (!clan.checkinStreak) clan.checkinStreak = {}
      if (!clan.lastCheckin) clan.lastCheckin = {}
      
      clan.checkins[m.sender] = today
      clan.checkinStreak[m.sender] = streak
      clan.lastCheckin[m.sender] = today
      clan.exp = (clan.exp || 0) + totalXP
      clan.memberXP[m.sender] = (clan.memberXP[m.sender] || 0) + totalXP
      
      await db.save()
      
      let txt = `✅ *ᴄʟᴀɴ ᴄʜᴇᴄᴋɪɴ!*\n\n`
      txt += `╭┈┈⬡「 📋 *ʜᴀꜱɪʟ* 」\n`
      txt += `┃ 📛 Clan: *${clan.name}*\n`
      txt += `┃ 👤 Member: @${m.sender.split('@')[0]}\n`
      txt += `┃ 🔥 Streak: *${streak} din*\n`
      txt += `┃ 🎁 XP mila: *+${totalXP}*\n`
      txt += `┃   └ Base: ${BASE_XP} + Bonus: ${bonusXP}\n`
      txt += `┃ 📈 Total XP clan: *${(clan.exp || 0).toLocaleString('id-ID')}*\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡`
      
      await m.reply(txt, { mentions: [m.sender] })
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

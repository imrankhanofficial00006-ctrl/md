// cr: Abdul MD
// clan/clanupgrade — ek file: metadata + code feature (gabungan se engine7/plugins/clan/clanupgrade.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "clanupgrade",
  "command": [
    "clanupgrade",
    "upgradeclan",
    "levelupclan"
  ],
  "category": "rpg",
  "desc": "Upgrade level clan use kar raha hai kas clan",
  "usage": ".clanupgrade",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 60,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/clan").split('\\').join('/')
module.exports = __hm.plugin("clan/clanupgrade", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/clanupgrade.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'clanupgrade',
      alias: ['upgradeclan', 'levelupclan'],
      category: 'rpg',
      description: 'Upgrade level clan use kar raha hai kas clan',
      usage: '.clanupgrade',
      example: '.clanupgrade',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 60,
      energi: 0,
      isEnabled: true
  }
  
  function getUpgradeCost(currentLevel) {
      return 50000 * Math.pow(currentLevel, 1.5)
  }
  
  function getLevelBenefits(level) {
      const benefits = {
          maxMembers: Math.min(10 + Math.floor(level / 2), 50),
          dailyBonus: 50 + (level * 10),
          warBonus: 5 + Math.floor(level / 2)
      }
      return benefits
  }
  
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
      
      if (clan.leader !== m.sender && clan.roles?.[m.sender] !== 'coleader') {
          return m.reply(`❌ Sirf *Leader* ya *Co-Leader* jo sakta hai upgrade clan!`)
      }
      
      const currentLevel = clan.level || 1
      const cost = getUpgradeCost(currentLevel)
      const currentBenefits = getLevelBenefits(currentLevel)
      const nextBenefits = getLevelBenefits(currentLevel + 1)
      
      if ((clan.bank || 0) < cost) {
          return m.reply(`❌ Kas clan nahi sirf!\n\n> Needed: *Rp ${cost.toLocaleString('id-ID')}*\n> Kas clan: *Rp ${(clan.bank || 0).toLocaleString('id-ID')}*\n> Cons: *Rp ${(cost - (clan.bank || 0)).toLocaleString('id-ID')}*`)
      }
      
      clan.bank -= cost
      clan.level = currentLevel + 1
      await db.save()
      
      let txt = `⬆️ *ᴄʟᴀɴ ᴜᴘɢʀᴀᴅᴇᴅ!*\n\n`
      txt += `╭┈┈⬡「 📊 *ʜᴀꜱɪʟ ᴜᴘɢʀᴀᴅᴇ* 」\n`
      txt += `┃ 📛 Clan: *${clan.name}*\n`
      txt += `┃ 🏆 Level: *${currentLevel}* → *${clan.level}*\n`
      txt += `┃ 💰 Fee: *-Rp ${cost.toLocaleString('id-ID')}*\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
      txt += `╭┈┈⬡「 ✨ *ʙᴇɴᴇꜰɪᴛ ʙᴀʀᴜ* 」\n`
      txt += `┃ 👥 Max member: ${currentBenefits.maxMembers} → ${nextBenefits.maxMembers}\n`
      txt += `┃ 🎁 Daily bonus: +${currentBenefits.dailyBonus} → +${nextBenefits.dailyBonus} XP\n`
      txt += `┃ ⚔️ War bonus: ${currentBenefits.warBonus}% → ${nextBenefits.warBonus}%\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡`
      
      await m.reply(txt)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

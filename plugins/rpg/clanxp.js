// cr: Abdul MD
// clan/clanxp — ek file: metadata + code feature (gabungan se engine7/plugins/clan/clanxp.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "clanxp",
  "command": [
    "clanxp",
    "xpclan",
    "clanexp"
  ],
  "category": "rpg",
  "desc": "dekhein XP clan aur kontribusi member",
  "usage": ".clanxp",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/clan").split('\\').join('/')
module.exports = __hm.plugin("clan/clanxp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/clanxp.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'clanxp',
      alias: ['xpclan', 'clanexp'],
      category: 'rpg',
      description: 'Dekhein XP clan aur kontribusi member',
      usage: '.clanxp',
      example: '.clanxp',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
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
      
      const memberContributions = {}
      if (clan.memberXP) {
          for (const member of clan.members) {
              memberContributions[member] = clan.memberXP[member] || 0
          }
      }
      
      const sortedMembers = Object.entries(memberContributions)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
      
      let txt = `📊 *ᴄʟᴀɴ ᴇxᴘ & ᴄᴏɴᴛʀɪʙᴜᴛɪᴏɴ*\n\n`
      txt += `╭┈┈⬡「 🏰 *ɪɴꜰᴏ ᴄʟᴀɴ* 」\n`
      txt += `┃ 📛 Naam: *${clan.name}*\n`
      txt += `┃ 📈 Total XP: *${(clan.exp || 0).toLocaleString('id-ID')}*\n`
      txt += `┃ 👥 Total Member: *${clan.members.length}*\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
      
      if (sortedMembers.length > 0) {
          txt += `╭┈┈⬡「 🎖️ *ᴛᴏᴘ ᴄᴏɴᴛʀɪʙᴜᴛᴏʀ* 」\n`
          for (let i = 0; i < sortedMembers.length; i++) {
              const [memberId, xp] = sortedMembers[i]
              const userData = db.getUser(memberId)
              const name = userData?.name || memberId.split('@')[0]
              const medal = i === 0 ? '🏆' : i === 1 ? '🥈' : i === 2 ? '🥉' : '📌'
              txt += `┃ ${medal} ${i+1}. *${name}*\n`
              txt += `┃    └ XP: ${xp.toLocaleString('id-ID')}\n`
          }
          txt += `╰┈┈┈┈┈┈┈┈⬡`
      } else {
          txt += `> Abhi nahi maujood hai kontribusi XP se member`
      }
      
      await m.reply(txt)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

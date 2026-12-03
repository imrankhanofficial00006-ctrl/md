// cr: Abdul MD
// clan/clanraid — ek file: metadata + code feature (gabungan se engine7/plugins/clan/clanraid.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "clanraid",
  "command": [
    "clanraid",
    "raid",
    "clanevent"
  ],
  "category": "rpg",
  "desc": "start karein raid event clan",
  "usage": ".clanraid",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3600,
  "energi": 10,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/clan").split('\\').join('/')
module.exports = __hm.plugin("clan/clanraid", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/clanraid.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'clanraid',
      alias: ['raid', 'clanevent'],
      category: 'rpg',
      description: 'Shuru karein raid event clan',
      usage: '.clanraid',
      example: '.clanraid',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3600,
      energi: 10,
      isEnabled: true
  }
  
  const RAID_TYPES = {
      'goblin': { name: '👺 Goblin Invasion', duration: 30, reward: 5000, xp: 1000, targetKills: 50 },
      'skeleton': { name: '💀 Skeleton Army', duration: 45, reward: 10000, xp: 2000, targetKills: 100 },
      'demon': { name: '👹 Demon Horde', duration: 60, reward: 20000, xp: 4000, targetKills: 200 },
      'dragon': { name: '🐉 Dragon Flight', duration: 90, reward: 50000, xp: 10000, targetKills: 500 }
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
          return m.reply(`❌ Sirf *Leader* ya *Co-Leader* jo sakta hai start kar raha hai raid!`)
      }
      
      if (clan.raid && clan.raid.active) {
          return m.reply(`⚠️ Raid ho raha ongoing!\n> Type karein *.clanraid* ke liye join raid.`)
      }
      
      const clanLevel = clan.level || 1
      let availableRaids = Object.entries(RAID_TYPES)
      if (clanLevel < 5) availableRaids = availableRaids.filter(r => r[0] !== 'dragon')
      if (clanLevel < 3) availableRaids = availableRaids.filter(r => r[0] !== 'demon')
      
      const selectedRaid = availableRaids[Math.floor(Math.random() * availableRaids.length)][1]
      
      clan.raid = {
          active: true,
          type: selectedRaid.name,
          kills: 0,
          targetKills: selectedRaid.targetKills,
          startTime: Date.now(),
          endTime: Date.now() + (selectedRaid.duration * 1000),
          reward: selectedRaid.reward,
          xp: selectedRaid.xp,
          participants: [],
          contributions: {}
      }
      
      await db.save()
      
      let txt = `⚔️ *ᴄʟᴀɴ ʀᴀɪᴅ ꜱᴛᴀʀᴛᴇᴅ!*\n\n`
      txt += `╭┈┈⬡「 🎯 *ʀᴀɪᴅ ɪɴꜰᴏ* 」\n`
      txt += `┃ 🏷️ Type: *${selectedRaid.name}*\n`
      txt += `┃ ⏱️ Duration: *${selectedRaid.duration} minute*\n`
      txt += `┃ 🎯 Target kills: *${selectedRaid.targetKills}*\n`
      txt += `┃ 💰 Reward: *Rp ${selectedRaid.reward.toLocaleString('id-ID')}*\n`
      txt += `┃ 📈 XP: *+${selectedRaid.xp}*\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
      txt += `> Type karein *.clanraid* ke liye join aur kill monster!`
      
      await m.reply(txt)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

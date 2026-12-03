// cr: Abdul MD
// clan/clanboss — ek file: metadata + code feature (gabungan se engine7/plugins/clan/clanboss.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "clanboss",
  "command": [
    "clanboss",
    "bossclan",
    "clanraidboss"
  ],
  "category": "rpg",
  "desc": "Fight boss clan ke liye mila XP aur reward",
  "usage": ".clanboss",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 300,
  "energi": 5,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/clan").split('\\').join('/')
module.exports = __hm.plugin("clan/clanboss", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/clanboss.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'clanboss',
      alias: ['bossclan', 'clanraidboss'],
      category: 'rpg',
      description: 'Fight boss clan ke liye mila XP aur reward',
      usage: '.clanboss',
      example: '.clanboss',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 300,
      energi: 5,
      isEnabled: true
  }
  
  const BOSSES = {
      1: { name: '🐗 Goblin Chief', hp: 5000, reward: 500, xp: 200, minLevel: 1 },
      2: { name: '🐉 Dragon Whelp', hp: 15000, reward: 1500, xp: 500, minLevel: 3 },
      3: { name: '👹 Ogre Warlord', hp: 30000, reward: 3000, xp: 1000, minLevel: 5 },
      4: { name: '🧙 Lich King', hp: 75000, reward: 7500, xp: 2500, minLevel: 8 },
      5: { name: '🐲 Ancient Dragon', hp: 150000, reward: 15000, xp: 5000, minLevel: 10 }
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
      
      const clanLevel = clan.level || 1
      let availableBosses = Object.values(BOSSES).filter(b => b.minLevel <= clanLevel)
      if (availableBosses.length === 0) availableBosses = [BOSSES[1]]
      
      if (!clan.boss) {
          const randomBoss = availableBosses[Math.floor(Math.random() * availableBosses.length)]
          clan.boss = {
              id: randomBoss.name,
              hp: randomBoss.hp,
              maxHp: randomBoss.hp,
              reward: randomBoss.reward,
              xp: randomBoss.xp,
              damage: 0,
              participants: []
          }
          await db.save()
      }
      
      const boss = clan.boss
      const bossData = Object.values(BOSSES).find(b => b.name === boss.id) || BOSSES[1]
      
      if (boss.hp <= 0) {
          delete clan.boss
          await db.save()
          return m.reply(`✅ Boss ho chuka defeated!\n> Intezar karein cooldown ke liye spawn boss naya.`)
      }
      
      const userPower = 100 + (user.level || 1) * 10
      const damage = Math.floor(Math.random() * (userPower - 50)) + 50
      const isCrit = Math.random() < 0.15
      const finalDamage = isCrit ? damage * 2 : damage
      
      boss.hp -= finalDamage
      boss.damage += finalDamage
      
      if (!boss.participants.includes(m.sender)) {
          boss.participants.push(m.sender)
      }
      
      let replyText = `⚔️ *ꜰɪɢʜᴛɪɴɢ ʙᴏꜱꜱ!*\n\n`
      replyText += `╭┈┈⬡「 🐉 *ʙᴏꜱꜱ ɪɴꜰᴏ* 」\n`
      replyText += `┃ 👾 Boss: *${boss.id}*\n`
      replyText += `┃ ❤️ HP: ${boss.hp.toLocaleString('id-ID')} / ${boss.maxHp.toLocaleString('id-ID')}\n`
      replyText += `╰┈┈┈┈┈┈┈┈⬡\n\n`
      replyText += `╭┈┈⬡「 💥 *ᴅᴀᴍᴀɢᴇ* 」\n`
      replyText += `┃ 👤 @${m.sender.split('@')[0]}\n`
      replyText += `┃ ⚡ Damage: *${finalDamage.toLocaleString('id-ID')}* ${isCrit ? '(🔥 CRITICAL!)' : ''}\n`
      replyText += `┃ 📊 Total damage clan: *${boss.damage.toLocaleString('id-ID')}*\n`
      replyText += `╰┈┈┈┈┈┈┈┈⬡`
      
      if (boss.hp <= 0) {
          const totalReward = boss.reward + (boss.damage / 100)
          const totalXp = boss.xp
          
          if (!clan.bank) clan.bank = 0
          clan.bank += totalReward
          clan.exp = (clan.exp || 0) + totalXp
          
          const participantBonus = Math.floor(totalReward / boss.participants.length)
          
          replyText += `\n\n🎉 *ʙᴏꜱꜱ ᴅᴇꜰᴇᴀᴛᴇᴅ!*\n\n`
          replyText += `╭┈┈⬡「 🎁 *ʀᴇᴡᴀʀᴅ* 」\n`
          replyText += `┃ 💰 Reward clan: *Rp ${totalReward.toLocaleString('id-ID')}*\n`
          replyText += `┃ 📈 XP clan: *+${totalXp.toLocaleString('id-ID')}*\n`
          replyText += `┃ 👥 Participant: ${boss.participants.length} shakhs\n`
          replyText += `┃ 🎁 Bonus Participant: *Rp ${participantBonus.toLocaleString('id-ID')}*/org\n`
          replyText += `╰┈┈┈┈┈┈┈┈⬡`
          
          for (const participant of boss.participants) {
              db.updateKoin(participant, participantBonus)
              if (!clan.memberXP) clan.memberXP = {}
              clan.memberXP[participant] = (clan.memberXP[participant] || 0) + Math.floor(totalXp / boss.participants.length)
          }
          
          delete clan.boss
      }
      
      await db.save()
      await m.reply(replyText, { mentions: [m.sender] })
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// clan/clanwar — ek file: metadata + code feature (gabungan se engine3/plugins/clan/clanwar.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "clanwar",
  "command": [
    "clanwar",
    "war",
    "guildwar"
  ],
  "category": "rpg",
  "desc": "War melawan clan doosra",
  "usage": ".clanwar <clan_id>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3600,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/clan").split('\\').join('/')
module.exports = __hm.plugin("clan/clanwar", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/clanwar.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'clanwar',
      alias: ['war', 'guildwar'],
      category: 'rpg',
      description: 'War melawan clan doosra',
      usage: '.clanwar <clan_id>',
      example: '.clanwar clan_123456',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3600,
      energi: 0,
      isEnabled: true
  }
  
  const REWARDS = {
      koinWin: 30000,
      koinLose: 6000,
      expWin: 15000,
      expLose: 3000,
      energiWin: 15,
      energiLose: 3,
      clanExpWin: 5000,
      clanExpLose: 1000
  }
  
  function calculatePower(db, clan) {
      let totalPower = 0
      for (const jid of clan.members) {
          const user = db.getUser(jid)
          const level = user?.rpg?.level || user?.level || 1
          const exp = user?.rpg?.exp || user?.exp || 0
          totalPower += (level * 100) + (exp / 10)
      }
      totalPower += (clan.level || 1) * 500
      totalPower += (clan.wins || 0) * 50
      return Math.floor(totalPower)
  }
  
  function getScaledRewards(clan) {
      const level = clan.level || 1
      const mult = 1 + (level * 0.1)
      return {
          koinWin: Math.floor(REWARDS.koinWin * mult),
          koinLose: Math.floor(REWARDS.koinLose * mult),
          expWin: Math.floor(REWARDS.expWin * mult),
          expLose: Math.floor(REWARDS.expLose * mult),
          energiWin: Math.floor(REWARDS.energiWin * mult),
          energiLose: Math.floor(REWARDS.energiLose * mult)
      }
  }
  
  function simulateWar(power1, power2) {
      const total = power1 + power2
      return Math.random() < (power1 / total) ? 1 : 2
  }
  
  function powerBar(p1, p2) {
      const total = p1 + p2
      const ratio = Math.round((p1 / total) * 10)
      return '🟩'.repeat(ratio) + '🟥'.repeat(10 - ratio)
  }
  
  async function handler(m) {
      const db = getDatabase()
      const user = db.getUser(m.sender)
      const targetClanId = m.text?.trim()
  
      if (!user?.clanId) return m.reply(`❌ Aap abhi nahi ke paas hai clan`)
  
      if (!targetClanId) {
          return m.reply(
              `⚔️ *CLAN WAR*\n\n` +
              `Tantang clan doosra ke liye berperang!\n\n` +
              `Misaal: *.clanwar clan_123456*\n` +
              `Check karein ID: *.clanleaderboard*\n\n` +
              `Requirement: Min 3 member per clan\n` +
              `Cooldown: 1 ghanta`
          )
      }
  
      if (!db.db.data.clans) db.db.data.clans = {}
  
      const myClan = db.db.data.clans[user.clanId]
      const enemyClan = db.db.data.clans[targetClanId]
          || Object.values(db.db.data.clans).find(c => c.name.toLowerCase() === targetClanId.toLowerCase())
          || Object.values(db.db.data.clans).find(c => c.id.toLowerCase() === targetClanId.toLowerCase())
  
      if (!myClan) return m.reply(`❌ Clan aap nahi mila`)
      if (!enemyClan) return m.reply(`❌ Clan Opponent nahi mila`)
      if (user.clanId === targetClanId) return m.reply(`❌ Nahi sakta hai war melawan clan khud`)
      if (myClan.members.length < 3) return m.reply(`❌ Clan aap zaroorat hai Min 3 member`)
      if (enemyClan.members.length < 3) return m.reply(`❌ Clan Opponent zaroorat hai Min 3 member`)
  
      const myPower = calculatePower(db, myClan)
      const enemyPower = calculatePower(db, enemyClan)
      const winner = simulateWar(myPower, enemyPower)
      const isWin = winner === 1
  
      const myR = getScaledRewards(myClan)
      const enemyR = getScaledRewards(enemyClan)
  
      if (isWin) {
          myClan.wins = (myClan.wins || 0) + 1
          myClan.exp = (myClan.exp || 0) + REWARDS.clanExpWin
          enemyClan.losses = (enemyClan.losses || 0) + 1
          enemyClan.exp = (enemyClan.exp || 0) + REWARDS.clanExpLose
  
          for (const jid of myClan.members) {
              db.updateKoin(jid, myR.koinWin)
              db.updateExp(jid, myR.expWin)
              db.updateEnergi(jid, myR.energiWin)
          }
          for (const jid of enemyClan.members) {
              db.updateKoin(jid, enemyR.koinLose)
              db.updateExp(jid, enemyR.expLose)
              db.updateEnergi(jid, enemyR.energiLose)
          }
      } else {
          myClan.losses = (myClan.losses || 0) + 1
          myClan.exp = (myClan.exp || 0) + REWARDS.clanExpLose
          enemyClan.wins = (enemyClan.wins || 0) + 1
          enemyClan.exp = (enemyClan.exp || 0) + REWARDS.clanExpWin
  
          for (const jid of myClan.members) {
              db.updateKoin(jid, myR.koinLose)
              db.updateExp(jid, myR.expLose)
              db.updateEnergi(jid, myR.energiLose)
          }
          for (const jid of enemyClan.members) {
              db.updateKoin(jid, enemyR.koinWin)
              db.updateExp(jid, enemyR.expWin)
              db.updateEnergi(jid, enemyR.energiWin)
          }
      }
  
      myClan.level = Math.floor(myClan.exp / 10000) + 1
      enemyClan.level = Math.floor(enemyClan.exp / 10000) + 1
      db.save()
  
      const myE = myClan.emblem || '🏰'
      const enE = enemyClan.emblem || '🏰'
      const bar = powerBar(myPower, enemyPower)
      const winnerClan = isWin ? myClan : enemyClan
      const winnerE = isWin ? myE : enE
      const r = isWin ? myR : myR
  
      let txt = `⚔️ *WAR Nateeja*\n\n`
      txt += `${myE} *${myClan.name}*  vs  *${enemyClan.name}* ${enE}\n`
      txt += `💪 ${myPower.toLocaleString('id-ID')}  vs  ${enemyPower.toLocaleString('id-ID')}\n`
      txt += `${bar}\n\n`
      txt += `${winnerE} *${winnerClan.name} WINS!*\n\n`
  
      if (isWin) {
          txt += `🎁 Reward per member:\n`
          txt += `+Rp ${myR.koinWin.toLocaleString('id-ID')} · +${myR.expWin.toLocaleString('id-ID')} EXP · +${myR.energiWin} Taqat\n`
          txt += `+${REWARDS.clanExpWin.toLocaleString('id-ID')} Clan EXP`
      } else {
          txt += `😔 Konsolasi per member:\n`
          txt += `+Rp ${myR.koinLose.toLocaleString('id-ID')} · +${myR.expLose.toLocaleString('id-ID')} EXP · +${myR.energiLose} Taqat\n`
          txt += `+${REWARDS.clanExpLose.toLocaleString('id-ID')} Clan EXP`
      }
  
      await m.reply(txt)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// clan/clanleaderboard — ek file: metadata + code feature (gabungan se engine3/plugins/clan/clanleaderboard.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "clanleaderboard",
  "command": [
    "clanleaderboard",
    "clanlb",
    "topclan",
    "guildrank"
  ],
  "category": "rpg",
  "desc": "dekhein ranking clan",
  "usage": ".clanleaderboard",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/clan").split('\\').join('/')
module.exports = __hm.plugin("clan/clanleaderboard", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/clanleaderboard.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'clanleaderboard',
      alias: ['clanlb', 'topclan', 'guildrank'],
      category: 'rpg',
      description: 'Dekhein ranking clan',
      usage: '.clanleaderboard',
      example: '.clanleaderboard',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function getRankTitle(level) {
      if (level >= 50) return '👑'
      if (level >= 30) return '💎'
      if (level >= 20) return '🏆'
      if (level >= 10) return '🥇'
      if (level >= 5) return '🥈'
      return '🥉'
  }
  
  async function handler(m) {
      const db = getDatabase()
  
      if (!db.db.data.clans) db.db.data.clans = {}
  
      const clans = Object.values(db.db.data.clans)
      if (clans.length === 0) {
          return m.reply(`🏰 Abhi nahi maujood hai clan Registered\n\nKe liye: *.clancreate <naam>*`)
      }
  
      clans.sort((a, b) => {
          const scoreA = ((a.wins || 0) * 100) + (a.exp || 0) + ((a.level || 1) * 500)
          const scoreB = ((b.wins || 0) * 100) + (b.exp || 0) + ((b.level || 1) * 500)
          return scoreB - scoreA
      })
  
      const medals = ['🥇', '🥈', '🥉']
  
      let txt = `🏰 *CLAN LEADERBOARD*\n\n`
  
      clans.slice(0, 10).forEach((clan, i) => {
          const medal = medals[i] || `${i + 1}.`
          const totalGames = (clan.wins || 0) + (clan.losses || 0)
          const winRate = totalGames > 0
              ? ((clan.wins / totalGames) * 100).toFixed(0)
              : '—'
          const emblem = clan.emblem || '🏰'
          const rank = getRankTitle(clan.level || 1)
  
          txt += `${medal} ${emblem} *${clan.name}*\n`
          txt += `   ${rank} Lv.${clan.level || 1} · ${clan.wins || 0}W/${clan.losses || 0}L (${winRate}%) · 👥 ${clan.members.length}\n\n`
      })
  
      txt += `Total *${clans.length}* clan Registered`
  
      await m.reply(txt)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

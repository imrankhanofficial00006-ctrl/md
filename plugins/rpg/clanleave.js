// cr: Abdul MD
// clan/clanleave — ek file: metadata + code feature (gabungan se engine3/plugins/clan/clanleave.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "clanleave",
  "command": [
    "clanleave",
    "leaveclan",
    "guildleave"
  ],
  "category": "rpg",
  "desc": "Exit se clan",
  "usage": ".clanleave",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/clan").split('\\').join('/')
module.exports = __hm.plugin("clan/clanleave", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/clanleave.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'clanleave',
      alias: ['leaveclan', 'guildleave'],
      category: 'rpg',
      description: 'Bahir niklein se clan',
      usage: '.clanleave',
      example: '.clanleave',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const db = getDatabase()
      const user = db.getUser(m.sender)
  
      if (!user?.clanId) return m.reply(`❌ Aap abhi nahi ke paas hai clan`)
      if (!db.db.data.clans) db.db.data.clans = {}
  
      const clan = db.db.data.clans[user.clanId]
      if (!clan) {
          db.setUser(m.sender, { clanId: null })
          db.save()
          return m.reply(`❌ Clan nahi mila, data cleaned`)
      }
  
      if (clan.leader === m.sender) {
          if (clan.members.length > 1) {
              return m.reply(
                  `❌ Aap hai leader!\n\n` +
                  `Transfer pehle: *.clantransfer @user*\n` +
                  `Ya kick sab member pehle`
              )
          }
          delete db.db.data.clans[user.clanId]
          db.setUser(m.sender, { clanId: null })
          db.save()
  
          const emblem = clan.emblem || '🏰'
          return m.reply(`${emblem} Clan *${clan.name}* ho chuka dibubarkan`)
      }
  
      clan.members = clan.members.filter(jid => jid !== m.sender)
      db.setUser(m.sender, { clanId: null })
      db.save()
  
      await m.reply(`👋 Aap bahir niklein se *${clan.name}*`)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

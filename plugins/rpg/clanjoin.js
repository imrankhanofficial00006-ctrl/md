// cr: Abdul MD
// clan/clanjoin — ek file: metadata + code feature (gabungan se engine3/plugins/clan/clanjoin.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "clanjoin",
  "command": [
    "clanjoin",
    "joinclan",
    "guildjoin"
  ],
  "category": "rpg",
  "desc": "Join karein ke clan",
  "usage": ".clanjoin <clan_id>",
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
module.exports = __hm.plugin("clan/clanjoin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/clanjoin.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'clanjoin',
      alias: ['joinclan', 'guildjoin'],
      category: 'rpg',
      description: 'Join karein ke clan',
      usage: '.clanjoin <clan_id>',
      example: '.clanjoin clan_123456',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  const MAX_MEMBERS = 50
  
  async function handler(m) {
      const db = getDatabase()
      const user = db.getUser(m.sender)
      const clanId = m.text?.trim()
  
      if (!clanId) {
          return m.reply(
              `🏰 *JOIN CLAN*\n\n` +
              `Daalein ID clan!\n\n` +
              `Misaal: *.clanjoin clan_123456*\n` +
              `Check karein ID: *.clanleaderboard*`
          )
      }
  
      if (user.clanId) {
          return m.reply(`❌ Aap ho chuka ke paas hai clan\nExit pehle: *.clanleave*`)
      }
  
      if (!db.db.data.clans) db.db.data.clans = {}
  
      const clan = db.db.data.clans[clanId]
          || Object.values(db.db.data.clans).find(c => c.name.toLowerCase() === clanId.toLowerCase())
          || Object.values(db.db.data.clans).find(c => c.id.toLowerCase() === clanId.toLowerCase())
      if (!clan) return m.reply(`❌ Clan nahi mila`)
      if (!clan.isOpen) return m.reply(`❌ *${clan.name}* ho raha Closed`)
      if (clan.members.length >= MAX_MEMBERS) return m.reply(`❌ *${clan.name}* ho chuka bhara hua (${MAX_MEMBERS}/${MAX_MEMBERS})`)
  
      clan.members.push(m.sender)
      db.setUser(m.sender, { clanId })
      db.save()
  
      const emblem = clan.emblem || '🏰'
  
      await m.reply(
          `${emblem} *WELCOME!*\n\n` +
          `@${m.sender.split('@')[0]} join ho gaya ke *${clan.name}*\n\n` +
          `Leader: @${clan.leader.split('@')[0]}\n` +
          `Members: ${clan.members.length}/${MAX_MEMBERS}\n\n` +
          `Dekhein info: *.claninfo*`,
          { mentions: [m.sender, clan.leader] }
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

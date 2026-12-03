// cr: Abdul MD
// clan/clanwaraccept — ek file: metadata + code feature (gabungan se engine7/plugins/clan/clanwaraccept.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "clanwaraccept",
  "command": [
    "clanwaraccept",
    "acceptwar",
    "waraccept",
    "terimawar"
  ],
  "category": "rpg",
  "desc": "Accept challenge clan war",
  "usage": ".clanwaraccept",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/clan").split('\\').join('/')
module.exports = __hm.plugin("clan/clanwaraccept", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/clanwaraccept.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'clanwaraccept',
      alias: ['acceptwar', 'waraccept', 'terimawar'],
      category: 'rpg',
      description: 'Accept challenge clan war',
      usage: '.clanwaraccept',
      example: '.clanwaraccept',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const user = db.getUser(m.sender)
      
      if (!user.clanId) {
          return m.reply(`❌ Aap abhi nahi ke paas hai clan!`)
      }
      
      const clan = db.db.data.clans[user.clanId]
      if (!clan) {
          return m.reply(`❌ Clan nahi mila!`)
      }
      
      if (clan.leader !== m.sender && clan.roles?.[m.sender] !== 'coleader') {
          return m.reply(`❌ Sirf *Leader* ya *Co-Leader* jo sakta hai received war!`)
      }
      
      if (!db.db.data.pendingWars) db.db.data.pendingWars = {}
      
      let pendingWar = null
      let pendingId = null
      
      for (const [id, war] of Object.entries(db.db.data.pendingWars)) {
          if (war.targetClanId === clan.id && war.status === 'pending') {
              pendingWar = war
              pendingId = id
              break
          }
      }
      
      if (!pendingWar) {
          return m.reply(`❌ Nahi maujood hai challenge war jo dakhil hon ke liye clanmu!`)
      }
      
      const attackerClan = db.db.data.clans[pendingWar.attackerClanId]
      if (!attackerClan) {
          delete db.db.data.pendingWars[pendingId]
          await db.save()
          return m.reply(`❌ Clan Sender ho chuka nahi maujood hai!`)
      }
      
      pendingWar.status = 'accepted'
      pendingWar.acceptedAt = new Date().toISOString()
      pendingWar.warStart = Date.now()
      pendingWar.warEnd = Date.now() + (24 * 60 * 60 * 1000)
      
      if (!db.db.data.activeWars) db.db.data.activeWars = {}
      const warId = `war_${Date.now()}`
      
      db.db.data.activeWars[warId] = {
          id: warId,
          attacker: pendingWar.attackerClanId,
          defender: pendingWar.targetClanId,
          startTime: pendingWar.warStart,
          endTime: pendingWar.warEnd,
          attackerScore: 0,
          defenderScore: 0,
          attackerMembers: [],
          defenderMembers: [],
          status: 'active'
      }
      
      delete db.db.data.pendingWars[pendingId]
      await db.save()
      
      let txt = `⚔️ *ᴄʟᴀɴ ᴡᴀʀ ᴀᴄᴄᴇᴘᴛᴇᴅ!*\n\n`
      txt += `╭┈┈⬡「 🎯 *ᴡᴀʀ ɪɴꜰᴏ* 」\n`
      txt += `┃ ⚔️ Attacker: *${attackerClan.name}*\n`
      txt += `┃ 🛡️ Defender: *${clan.name}*\n`
      txt += `┃ ⏰ Duration: *24 ghanta*\n`
      txt += `┃ 📅 Shuru karein: Abhi\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
      txt += `> Type karein *.clanwar* ke liye dekhein status war!\n> Type karein *.clanwarscore* ke liye dekhein Score!`
      
      for (const member of clan.members) {
          await sock.sendMessage(member, { text: txt }).catch(() => {})
      }
      for (const member of attackerClan.members) {
          await sock.sendMessage(member, { text: txt }).catch(() => {})
      }
      
      await m.reply(txt)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

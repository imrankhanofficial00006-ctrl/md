// cr: Abdul MD
// clan/clanrename — ek file: metadata + code feature (gabungan se engine7/plugins/clan/clanrename.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "clanrename",
  "command": [
    "clanrename",
    "renameclan",
    "guildrename"
  ],
  "category": "rpg",
  "desc": "change karein Name clan",
  "usage": ".clanrename <nama baru>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 30,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/clan").split('\\').join('/')
module.exports = __hm.plugin("clan/clanrename", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/clanrename.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'clanrename',
      alias: ['renameclan', 'guildrename'],
      category: 'rpg',
      description: 'Badlein naam clan',
      usage: '.clanrename <naam naya>',
      example: '.clanrename DarkPhoenix',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 30,
      energi: 0,
      isEnabled: true
  }
  
  const MAX_CLAN_NAME = 20
  const RENAME_COST = 25000
  
  async function handler(m) {
      const db = getDatabase()
      const user = db.getUser(m.sender)
      const newName = m.text?.trim()
      
      if (!newName) {
          return m.reply(`🏷️ *ᴄʟᴀɴ ʀᴇɴᴀᴍᴇ*\n\n> Naam likhein clan naya!\n> Fee: *Rp ${RENAME_COST.toLocaleString('id-ID')}*\n\n> Misaal: .clanrename DarkPhoenix`)
      }
      
      if (newName.length > MAX_CLAN_NAME) {
          return m.reply(`❌ Naam clan Max ${MAX_CLAN_NAME} karakter!`)
      }
      
      if (!/^[a-zA-Z0-9\s]+$/.test(newName)) {
          return m.reply(`❌ Naam clan sirf ijazat Letter, number, aur spasi!`)
      }
      
      if (!user.clanId) {
          return m.reply(`❌ Aap abhi nahi ke paas hai clan!\n> Banayein clan ke sath *.clancreate*`)
      }
      
      const clan = db.db.data.clans[user.clanId]
      if (!clan) {
          return m.reply(`❌ Clan nahi mila!`)
      }
      
      if (clan.leader !== m.sender) {
          return m.reply(`❌ Sirf *leader* clan jo sakta hai rename clan!`)
      }
      
      const existingClan = Object.values(db.db.data.clans).find(c => c.name.toLowerCase() === newName.toLowerCase())
      if (existingClan && existingClan.id !== clan.id) {
          return m.reply(`❌ Naam clan *${newName}* ho chuka istemal hota hai!`)
      }
      
      if ((user.koin || 0) < RENAME_COST) {
          return m.reply(`❌ Balance nahi sirf!\n\n> Needed: *Rp ${RENAME_COST.toLocaleString('id-ID')}*\n> Aap ke paas hai: *Rp ${(user.koin || 0).toLocaleString('id-ID')}*`)
      }
      
      const oldName = clan.name
      clan.name = newName
      db.updateKoin(m.sender, -RENAME_COST)
      await db.save()
      
      let txt = `🏷️ *ᴄʟᴀɴ ʀᴇɴᴀᴍᴇᴅ!*\n\n`
      txt += `╭┈┈⬡「 📋 *ʀᴇꜱᴜʟᴛ* 」\n`
      txt += `┃ 📛 Naam purana: *${oldName}*\n`
      txt += `┃ ✨ Naam naya: *${newName}*\n`
      txt += `┃ 👑 Leader: @${m.sender.split('@')[0]}\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
      txt += `> -Rp ${RENAME_COST.toLocaleString('id-ID')}`
      
      await m.reply(txt, { mentions: [m.sender] })
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

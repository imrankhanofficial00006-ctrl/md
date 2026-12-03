// cr: Abdul MD
// clan/clandesc — ek file: metadata + code feature (gabungan se engine7/plugins/clan/clandesc.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "clandesc",
  "command": [
    "clandesc",
    "editdesc",
    "clandescription"
  ],
  "category": "rpg",
  "desc": "Edit Description clan",
  "usage": ".clandesc <deskripsi>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 15,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/clan").split('\\').join('/')
module.exports = __hm.plugin("clan/clandesc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/clandesc.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'clandesc',
      alias: ['editdesc', 'clandescription'],
      category: 'rpg',
      description: 'Edit tafseel clan',
      usage: '.clandesc <tafseel>',
      example: '.clandesc Clan pejuang sejati',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 15,
      energi: 0,
      isEnabled: true
  }
  
  const MAX_DESC = 100
  
  async function handler(m) {
      const db = getDatabase()
      const user = db.getUser(m.sender)
      const description = m.text?.trim()
      
      if (!description) {
          return m.reply(`📝 *ᴄʟᴀɴ ᴅᴇꜱᴄʀɪᴘᴛɪᴏɴ*\n\n> Daalein tafseel clan naya!\n> Max ${MAX_DESC} Character\n\n> Misaal: .clandesc Clan pejuang sejati`)
      }
      
      if (description.length > MAX_DESC) {
          return m.reply(`❌ Tafseel Max ${MAX_DESC} karakter!`)
      }
      
      if (!user.clanId) {
          return m.reply(`❌ Aap abhi nahi ke paas hai clan!\n> Banayein clan ke sath *.clancreate*`)
      }
      
      const clan = db.db.data.clans[user.clanId]
      if (!clan) {
          return m.reply(`❌ Clan nahi mila!`)
      }
      
      if (clan.leader !== m.sender) {
          return m.reply(`❌ Sirf *leader* clan jo sakta hai edit tafseel!`)
      }
      
      clan.description = description
      await db.save()
      
      let txt = `📝 *ᴄʟᴀɴ ᴅᴇꜱᴄʀɪᴘᴛɪᴏɴ ᴜᴘᴅᴀᴛᴇᴅ!*\n\n`
      txt += `╭┈┈⬡「 📋 *ʜᴀꜱɪʟ* 」\n`
      txt += `┃ 📛 Naam clan: *${clan.name}*\n`
      txt += `┃ 📝 Tafseel naya:\n`
      txt += `┃ ✨ *${description}*\n`
      txt += `┃ 👑 Leader: @${m.sender.split('@')[0]}\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡`
      
      await m.reply(txt, { mentions: [m.sender] })
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// clan/logoclan — ek file: metadata + code feature (gabungan se engine7/plugins/clan/logoclan.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "clanlogo",
  "command": [
    "clanlogo",
    "setlogo",
    "clanicon"
  ],
  "category": "rpg",
  "desc": "Set logo clan (reply Image)",
  "usage": ".clanlogo (reply Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 20,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/clan").split('\\').join('/')
module.exports = __hm.plugin("clan/logoclan", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/logoclan.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmUrl = require('url').pathToFileURL(__filename).href;
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const { fileURLToPath } = require("node:url");
  
  
  const pluginConfig = {
      name: 'clanlogo',
      alias: ['setlogo', 'clanicon'],
      category: 'rpg',
      description: 'Set logo clan (reply tasveer)',
      usage: '.clanlogo (reply tasveer)',
      example: '.clanlogo',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 20,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const user = db.getUser(m.sender)
      
      if (!user.clanId) {
          return m.reply(`❌ Aap abhi nahi ke paas hai clan!\n> Banayein clan ke sath *.clancreate*`)
      }
      
      const clan = db.db.data.clans[user.clanId]
      if (!clan) {
          return m.reply(`❌ Clan nahi mila!`)
      }
      
      if (clan.leader !== m.sender) {
          return m.reply(`❌ Sirf *leader* clan jo sakta hai set logo!`)
      }
      
      if (!m.quoted || !m.quoted.message?.imageMessage) {
          return m.reply(`🖼️ *ᴄʟᴀɴ ʟᴏɢᴏ*\n\n> Reply tasveer jo chahte hain banaya gaya logo clan!\n\n> Misaal: reply tasveer phir type karein .clanlogo`)
      }
      
      await m.reply('⏳ *Mengupload logo clan...*')
      
      const media = await m.quoted.download()
      const logoDir = path.join(__dirname, '../../temp/clan_logo')
      
      if (!fs.existsSync(logoDir)) {
          fs.mkdirSync(logoDir, { recursive: true })
      }
      
      const logoPath = path.join(logoDir, `${clan.id}.jpg`)
      fs.writeFileSync(logoPath, media)
      
      if (!clan.logo) clan.logo = {}
      clan.logo.url = logoPath
      clan.logo.updatedAt = new Date().toISOString()
      await db.save()
      
      let txt = `🖼️ *ᴄʟᴀɴ ʟᴏɢᴏ ᴜᴘᴅᴀᴛᴇᴅ!*\n\n`
      txt += `╭┈┈⬡「 📋 *ʜᴀꜱɪʟ* 」\n`
      txt += `┃ 📛 Clan: *${clan.name}*\n`
      txt += `┃ 🖼️ Logo naya kamyab save hota hai!\n`
      txt += `┃ 👑 Leader: @${m.sender.split('@')[0]}\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡`
      
      await m.reply(txt, { mentions: [m.sender] })
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

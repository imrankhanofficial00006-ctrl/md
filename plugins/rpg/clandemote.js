// cr: Abdul MD
// clan/clandemote — ek file: metadata + code feature (gabungan se engine7/plugins/clan/clandemote.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "clandemote",
  "command": [
    "clandemote",
    "demoteclan",
    "removerole"
  ],
  "category": "rpg",
  "desc": "Lower karein jabatan member",
  "usage": ".clandemote @user",
  "owner": false,
  "group": true,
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
module.exports = __hm.plugin("clan/clandemote", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/clandemote.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'clandemote',
      alias: ['demoteclan', 'removerole'],
      category: 'rpg',
      description: 'Lower karein jabatan member',
      usage: '.clandemote @user',
      example: '.clandemote @user',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { mention }) {
      const db = getDatabase()
      const user = db.getUser(m.sender)
      const args = m.text?.trim().split(/\s+/)
      
      let target = mention?.[0] || (args[0] ? (args[0].includes('@') ? args[0] : null) : null)
      
      if (!target) {
          return m.reply(`📉 *ᴄʟᴀɴ ᴅᴇᴍᴏᴛᴇ*\n\n> Lower karein jabatan member ke member normal\n\n> Misaal: .clandemote @user`)
      }
      
      target = target.replace('@', '').replace(/[^0-9]/g, '') + '@s.whatsapp.net'
      
      if (!user.clanId) {
          return m.reply(`❌ Aap abhi nahi ke paas hai clan!`)
      }
      
      const clan = db.db.data.clans[user.clanId]
      if (!clan) {
          return m.reply(`❌ Clan nahi mila!`)
      }
      
      if (clan.leader !== m.sender) {
          return m.reply(`❌ Sirf *leader* clan jo sakta hai demote member!`)
      }
      
      if (!clan.members.includes(target)) {
          return m.reply(`❌ Target nahi hai member clan aap!`)
      }
      
      if (target === m.sender) {
          return m.reply(`❌ Nahi sakta hai demote diri khud!`)
      }
      
      if (!clan.roles?.[target]) {
          return m.reply(`❌ Target nahi rakhta hai jabatan sirf!`)
      }
      
      const oldRole = clan.roles[target]
      delete clan.roles[target]
      await db.save()
      
      let txt = `📉 *ᴄʟᴀɴ ᴅᴇᴍᴏᴛᴇ!*\n\n`
      txt += `╭┈┈⬡「 📋 *ʜᴀꜱɪʟ* 」\n`
      txt += `┃ 📛 Clan: *${clan.name}*\n`
      txt += `┃ 👤 Member: @${target.split('@')[0]}\n`
      txt += `┃ 🔻 Jabatan purana: *${oldRole === 'coleader' ? 'Co-Leader' : 'Elder'}*\n`
      txt += `┃ 📌 Jabatan naya: *Member*\n`
      txt += `┃ 👑 Didemote ki taraf se: @${m.sender.split('@')[0]}\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡`
      
      await m.reply(txt, { mentions: [target, m.sender] })
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

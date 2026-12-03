// cr: Abdul MD
// group/unmute — ek file: metadata + code feature (gabungan se engine3/plugins/group/unmute.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "unmute",
  "command": [
    "unbisukan"
  ],
  "category": "group",
  "desc": "Open kar raha hai mute Group",
  "usage": ".unmute",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/unmute", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/unmute.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'unmute',
      alias: ['unbisukan'],
      category: 'group',
      description: 'Open kar raha hai mute group',
      usage: '.unmute',
      example: '.unmute',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: true,
      isBotAdmin: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function handler(m, { sock }) {
      const db = getDatabase()
      const group = db.getGroup(m.chat) || {}
      const groupName = m.groupMetadata.subject
  
      if (!group.mute) return m.reply('❌ Group nahi ho raha di-mute.')
  
      db.setGroup(m.chat, { ...group, mute: false })
      m.reply(`✅ Group *${groupName}* kamyab mein-unmute ki taraf se @${m.sender.split('@')[0]}\n\nTamam member abhi sakta hai bhej raha paigham.`, { mentions: [m.sender] })
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

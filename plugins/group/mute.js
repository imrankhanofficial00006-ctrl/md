// cr: Abdul MD
// group/mute — ek file: metadata + code feature (gabungan se engine3/plugins/group/mute.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "mute",
  "command": [
    "bisukan"
  ],
  "category": "group",
  "desc": "Bisukan poora Group (sirf admin jo sakta bhejein Message)",
  "usage": ".mute",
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
module.exports = __hm.plugin("group/mute", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mute.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'mute',
      alias: ['bisukan'],
      category: 'group',
      description: 'Bisukan tamam group (sirf admin jo sakta hai bhejein paigham)',
      usage: '.mute',
      example: '.mute',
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
  
      if (group.mute) return m.reply('❌ Group ho chuka mein Condition mute.')
  
      db.setGroup(m.chat, { ...group, mute: true })
      m.reply(`✅ Group *${groupName}* kamyab mein-mute ki taraf se @${m.sender.split('@')[0]}\n\nSirf admin jo sakta hai bhej raha paigham.\nType karein *${m.prefix}unmute* ke liye open kar raha hai wapis.`, { mentions: [m.sender] })
  }
  
  function isMuted(groupJid, db) {
      const group = db.getGroup(groupJid) || {}
      return !!group.mute
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "isMuted", { enumerable: true, get: () => isMuted });
  return __hmExports
})

// cr: Abdul MD
// group/antijudol — ek file: metadata + code feature (gabungan se engine3/plugins/group/antijudol.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "antijudol",
  "command": [
    "antijudol",
    "antijudi",
    "nojudi",
    "antislot"
  ],
  "category": "group",
  "desc": "Deteksi Content judol Group mein",
  "usage": ".antijudol <on/off/metode> [kick/remove]",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/antijudol", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/antijudol.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
      name: 'antijudol',
      alias: ['antijudi', 'nojudi', 'antislot'],
      category: 'group',
      description: 'Deteksi Content judol Group mein',
      usage: '.antijudol <on/off/metode> [kick/remove]',
      example: '.antijudol on',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: true,
      isBotAdmin: true,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  function handler(m) {
      const db = getDatabase()
      const groupData = db.getGroup(m.chat) || {}
      const option = m.text?.toLowerCase()?.trim()
  
      if (!option) {
          const status = groupData.antijudol || 'off'
          const mode = groupData.antijudolMode || 'remove'
          return m.reply(
              `🎰 *ᴀɴᴛɪᴊᴜᴅᴏʟ*\n\n` +
              `> Status: *${status.toUpperCase()}*\n` +
              `> Mode: *${mode.toUpperCase()}*\n\n` +
              `> Deteksi Content judol jaise judi, slot, gacor, maxwin, togel, bonus member, link alternatif, aur pattern sejenis.\n\n` +
              `> \`${m.prefix}antijudol on\`\n` +
              `> \`${m.prefix}antijudol off\`\n` +
              `> \`${m.prefix}antijudol Method kick\`\n` +
              `> \`${m.prefix}antijudol Method remove\``
          )
      }
  
      if (option === 'on') {
          db.setGroup(m.chat, { antijudol: 'on' })
          return m.reply('✅ *AntiJudol enabled*')
      }
  
      if (option === 'off') {
          db.setGroup(m.chat, { antijudol: 'off' })
          return m.reply('❌ *AntiJudol disabled*')
      }
  
      if (option.startsWith('metode')) {
          const method = m.args?.[1]?.toLowerCase()
          if (method === 'kick') {
              db.setGroup(m.chat, { antijudol: 'on', antijudolMode: 'kick' })
              return m.reply('✅ *AntiJudol mode KICK enabled*')
          }
          if (method === 'remove' || method === 'delete') {
              db.setGroup(m.chat, { antijudol: 'on', antijudolMode: 'remove' })
              return m.reply('✅ *AntiJudol mode DELETE enabled*')
          }
          return m.reply(`❌ Method ghalat hai! Istemal karein: \`kick\` ya \`remove\``)
      }
  
      if (option === 'kick') {
          db.setGroup(m.chat, { antijudol: 'on', antijudolMode: 'kick' })
          return m.reply('✅ *AntiJudol mode KICK enabled*')
      }
  
      if (option === 'remove' || option === 'delete') {
          db.setGroup(m.chat, { antijudol: 'on', antijudolMode: 'remove' })
          return m.reply('✅ *AntiJudol mode DELETE enabled*')
      }
  
      return m.reply('❌ Option ghalat hai! Istemal karein: `on`, `off`, `Method kick`, `Method remove`')
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// group/antiphising — ek file: metadata + code feature (gabungan se engine3/plugins/group/antiphising.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "antiphising",
  "command": [
    "antiphising",
    "antiphishing",
    "antiscamlink",
    "nophising"
  ],
  "category": "group",
  "desc": "Deteksi Content phising Group mein",
  "usage": ".antiphising <on/off/metode> [kick/remove]",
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
module.exports = __hm.plugin("group/antiphising", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/antiphising.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
      name: 'antiphising',
      alias: ['antiphishing', 'antiscamlink', 'nophising'],
      category: 'group',
      description: 'Deteksi Content phising Group mein',
      usage: '.antiphising <on/off/metode> [kick/remove]',
      example: '.antiphising on',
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
          const status = groupData.antiphising || 'off'
          const mode = groupData.antiphisingMode || 'remove'
          return m.reply(
              `🎣 *ᴀɴᴛɪᴘʜɪsɪɴɢ*\n\n` +
              `> Status: *${status.toUpperCase()}*\n` +
              `> Mode: *${mode.toUpperCase()}*\n\n` +
              `> Deteksi paigham phising jaise click karein link, verifikasi Account, login Fake, shortener mencurigakan, URL IP, punycode, aur pattern sejenis.\n\n` +
              `> \`${m.prefix}antiphising on\`\n` +
              `> \`${m.prefix}antiphising off\`\n` +
              `> \`${m.prefix}antiphising Method kick\`\n` +
              `> \`${m.prefix}antiphising Method remove\``
          )
      }
  
      if (option === 'on') {
          db.setGroup(m.chat, { antiphising: 'on' })
          return m.reply('✅ *AntiPhising enabled*')
      }
  
      if (option === 'off') {
          db.setGroup(m.chat, { antiphising: 'off' })
          return m.reply('❌ *AntiPhising disabled*')
      }
  
      if (option.startsWith('metode')) {
          const method = m.args?.[1]?.toLowerCase()
          if (method === 'kick') {
              db.setGroup(m.chat, { antiphising: 'on', antiphisingMode: 'kick' })
              return m.reply('✅ *AntiPhising mode KICK enabled*')
          }
          if (method === 'remove' || method === 'delete') {
              db.setGroup(m.chat, { antiphising: 'on', antiphisingMode: 'remove' })
              return m.reply('✅ *AntiPhising mode DELETE enabled*')
          }
          return m.reply('❌ Method ghalat hai! Istemal karein: `kick` ya `remove`')
      }
  
      if (option === 'kick') {
          db.setGroup(m.chat, { antiphising: 'on', antiphisingMode: 'kick' })
          return m.reply('✅ *AntiPhising mode KICK enabled*')
      }
  
      if (option === 'remove' || option === 'delete') {
          db.setGroup(m.chat, { antiphising: 'on', antiphisingMode: 'remove' })
          return m.reply('✅ *AntiPhising mode DELETE enabled*')
      }
  
      return m.reply('❌ Option ghalat hai! Istemal karein: `on`, `off`, `Method kick`, `Method remove`')
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

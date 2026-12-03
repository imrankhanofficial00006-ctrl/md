// cr: Abdul MD
// group/antilinkgc — ek file: metadata + code feature (gabungan se engine3/plugins/group/antilinkgc.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "antilinkgc",
  "command": [
    "antilinkgc",
    "algc",
    "antilinkgrup"
  ],
  "category": "group",
  "desc": "Anti link WhatsApp (Group, Channel, wa.me)",
  "usage": ".antilinkgc <on/off/metode> [kick/remove]",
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
module.exports = __hm.plugin("group/antilinkgc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/antilinkgc.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const pluginConfig = {
      name: 'antilinkgc',
      alias: ['algc', 'antilinkgrup'],
      category: 'group',
      description: 'Anti link WhatsApp (group, Channel, wa.me)',
      usage: '.antilinkgc <on/off/metode> [kick/remove]',
      example: '.antilinkgc on',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true,
      isAdmin: true,
      isBotAdmin: true
  }
  
  
  
  function handler(m, { sock }) {
      const db = getDatabase()
      const option = m.text?.toLowerCase()?.trim()
      
      if (!option) {
          const groupData = db.getGroup(m.chat) || {}
          const status = groupData.antilinkgc || 'off'
          const mode = groupData.antilinkgcMode || 'remove'
          
          return m.reply(
              `🔗 *ᴀɴᴛɪʟɪɴᴋ ᴡᴀ*\n\n` +
              `╭┈┈⬡「 📋 *sᴛᴀᴛᴜs* 」\n` +
              `┃ ◦ Status: *${status.toUpperCase()}*\n` +
              `┃ ◦ Mode: *${mode.toUpperCase()}*\n` +
              `╰┈┈⬡\n\n` +
              `*ᴅᴇᴛᴇᴋsɪ:*\n` +
              `> • chat.whatsapp.com (group)\n` +
              `> • wa.me (Contact)\n` +
              `> • whatsapp.com/channel (Channel)\n\n` +
              `*ᴄᴀʀᴀ ᴘᴀᴋᴀɪ:*\n` +
              `> \`${m.prefix}antilinkgc on\` - On karein\n` +
              `> \`${m.prefix}antilinkgc off\` - Off karein\n` +
              `> \`${m.prefix}antilinkgc Method kick\` - Mode kick user\n` +
              `> \`${m.prefix}antilinkgc Method remove\` - Mode delete karein paigham`
          )
      }
      
      if (option === 'on') {
          db.setGroup(m.chat, { antilinkgc: 'on' })
          return m.reply(`✅ *ᴀɴᴛɪʟɪɴᴋ ᴡᴀ* enabled!\n\n> Link WA hoga delete kiya gaya automatic.`)
      }
      
      if (option === 'off') {
          db.setGroup(m.chat, { antilinkgc: 'off' })
          return m.reply(`❌ *ᴀɴᴛɪʟɪɴᴋ ᴡᴀ* disabled!`)
      }
      
      if (option.startsWith('metode')) {
          const method = m.args?.[1]?.toLowerCase()
          if (method === 'kick') {
              db.setGroup(m.chat, { antilinkgc: 'on', antilinkgcMode: 'kick' })
              return m.reply(`✅ *ᴀɴᴛɪʟɪɴᴋ ᴡᴀ* mode KICK enabled!\n\n> User jo bhejein link WA hoga mein-kick.`)
          } else if (method === 'remove' || method === 'delete') {
              db.setGroup(m.chat, { antilinkgc: 'on', antilinkgcMode: 'remove' })
              return m.reply(`✅ *ᴀɴᴛɪʟɪɴᴋ ᴡᴀ* mode DELETE enabled!\n\n> Paigham ke sath link WA hoga delete kiya gaya.`)
          } else {
              return m.reply(`❌ Method ghalat hai! Istemal karein: \`kick\` ya \`remove\`\n\n> Misaal: \`${m.prefix}antilinkgc Method kick\``)
          }
      }
      
      if (option === 'kick') {
          db.setGroup(m.chat, { antilinkgc: 'on', antilinkgcMode: 'kick' })
          return m.reply(`✅ *ᴀɴᴛɪʟɪɴᴋ ᴡᴀ* mode KICK enabled!\n\n> User jo bhejein link WA hoga mein-kick.`)
      }
      
      if (option === 'remove' || option === 'delete') {
          db.setGroup(m.chat, { antilinkgc: 'on', antilinkgcMode: 'remove' })
          return m.reply(`✅ *ᴀɴᴛɪʟɪɴᴋ ᴡᴀ* mode DELETE enabled!\n\n> Paigham ke sath link WA hoga delete kiya gaya.`)
      }
      
      return m.reply(`❌ Option ghalat hai! Istemal karein: \`on\`, \`off\`, \`Method kick\`, \`Method remove\``)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

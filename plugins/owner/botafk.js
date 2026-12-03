// cr: Abdul MD
// owner/botafk — ek file: metadata + code feature (gabungan se engine3/plugins/owner/botafk.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "botafk",
  "command": [
    "botafk",
    "afkbot",
    "afkmode"
  ],
  "category": "owner",
  "desc": "Mode AFK ke liye bot - bot nahi merespon command, sirf reply Message AFK",
  "usage": ".botafk <alasan>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/botafk", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/botafk.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const moment = __hmDef(require("moment-timezone"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'botafk',
      alias: ['afkbot', 'afkmode'],
      category: 'owner',
      description: 'Mode AFK ke liye bot - bot nahi merespon command, sirf reply paigham AFK',
      usage: '.botafk <alasan>',
      example: '.botafk Dobara rest',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const currentAfk = db.setting('botAfk')
      
      if (currentAfk && currentAfk.active) {
          db.setting('botAfk', { active: false })
          await m.react('✅')
          
          const afkDuration = Date.now() - currentAfk.since
          const duration = formatDuration(afkDuration)
          
          return m.reply(
              `✅ *ʙᴏᴛ ᴋᴇᴍʙᴀʟɪ ᴏɴʟɪɴᴇ*\n\n` +
              `╭┈┈⬡「 📊 *sᴛᴀᴛɪsᴛɪᴋ ᴀꜰᴋ* 」\n` +
              `┃ ⏱️ ᴅᴜʀᴀsɪ: \`${duration}\`\n` +
              `┃ 📝 ᴀʟᴀsᴀɴ: \`${currentAfk.reason || '-'}\`\n` +
              `╰┈┈⬡\n\n` +
              `> Bot Ready received command!`
          )
      } else {
          const reason = m.args.join(' ') || 'AFK'
          
          db.setting('botAfk', {
              active: true,
              reason: reason,
              since: Date.now()
          })
          
          await m.react('💤')
          return m.reply(
              `💤 *ʙᴏᴛ ᴀꜰᴋ ᴀᴋᴛɪꜰ*\n\n` +
              `╭┈┈⬡「 📋 *ɪɴꜰᴏ* 」\n` +
              `┃ 📝 ᴀʟᴀsᴀɴ: \`${reason}\`\n` +
              `┃ ⏰ sᴇᴊᴀᴋ: \`${moment().tz('Asia/Jakarta').format('HH:mm:ss')}\`\n` +
              `╰┈┈⬡\n\n` +
              `╭┈┈⬡「 🔒 *ᴀᴋsᴇs* 」\n` +
              `┃ ✅ Bot Owner\n` +
              `┃ ✅ Bot khud (fromMe)\n` +
              `┃ ❌ Sab user doosra\n` +
              `╰┈┈⬡\n\n` +
              `> User doosra hoga sakta hai paigham AFK\n` +
              `> Type karein \`${m.prefix}botafk\` ke liye wapis online`
          )
      }
  }
  
  function formatDuration(ms) {
      const seconds = Math.floor(ms / 1000)
      const minutes = Math.floor(seconds / 60)
      const hours = Math.floor(minutes / 60)
      const days = Math.floor(hours / 24)
      
      if (days > 0) return `${days} Day ${hours % 24} jam`
      if (hours > 0) return `${hours} jam ${minutes % 60} minute`
      if (minutes > 0) return `${minutes} minute ${seconds % 60} second`
      return `${seconds} second`
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

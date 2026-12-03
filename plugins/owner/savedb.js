// cr: Abdul MD
// owner/savedb — ek file: metadata + code feature (gabungan se engine3/plugins/owner/savedb.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "savedb",
  "command": ["savedb", "downloaddb"],
  "category": "owner",
  "desc": "Download file database",
  "usage": ".savedb",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 30,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/savedb", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/savedb.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const moment = __hmDef(require("moment-timezone"));
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'savedb',
      alias: ['backupdb', 'downloaddb', 'getdb'],
      category: 'owner',
      description: 'Download file database',
      usage: '.savedb',
      example: '.savedb',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 30,
      energi: 0,
      isEnabled: true
  }
  async function handler(m, { sock }) {
      if (!config.isOwner(m.sender)) {
          return m.reply('❌ *Owner Only!*')
      }
      const dbPath = path.join(process.cwd(), 'database', 'db.json')
      if (!fs.existsSync(dbPath)) {
          return m.reply(`❌ File database nahi mila!`)
      }
      try {
          const stats = fs.statSync(dbPath)
          const data = fs.readFileSync(dbPath)
          const now = moment().tz('Asia/Jakarta')
          const timestamp = now.format('YYYY-MM-DD_HH-mm-ss')
          const fileName = `db_backup_${timestamp}.json`
          await sock.sendMessage(m.chat, {
              document: data,
              fileName: fileName,
              mimetype: 'application/json',
              caption: `📦 *ᴅᴀᴛᴀʙᴀsᴇ ʙᴀᴄᴋᴜᴘ*\n\n` +
                  `╭┈┈⬡「 📋 *ɪɴғᴏ* 」\n` +
                  `┃ 📁 File: \`db.json\`\n` +
                  `┃ 📊 Size: \`${(stats.size / 1024).toFixed(2)} KB\`\n` +
                  `┃ 📅 Date: \`${now.format('DD/MM/YYYY')}\`\n` +
                  `┃ ⏰ Time: \`${now.format('HH:mm:ss')}\`\n` +
                  `╰┈┈┈┈┈┈┈┈⬡`
          }, { quoted: m })
      } catch (error) {
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

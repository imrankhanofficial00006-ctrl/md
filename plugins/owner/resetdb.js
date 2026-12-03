// cr: Abdul MD
// owner/resetdb — ek file: metadata + code feature (gabungan se engine3/plugins/owner/resetdb.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "resetdb",
  "command": [
    "resetdb",
    "cleardb",
    "wipedb"
  ],
  "category": "owner",
  "desc": "Reset tamam data database",
  "usage": ".resetdb [confirm]",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 60,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/resetdb", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/resetdb.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'resetdb',
      alias: ['cleardb', 'wipedb'],
      category: 'owner',
      description: 'Reset sab data database',
      usage: '.resetdb [confirm]',
      example: '.resetdb confirm',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 60,
      energi: 0,
      isEnabled: true
  }
  
  if (!global.resetDbPending) global.resetDbPending = {}
  
  async function handler(m, { sock }) {
      if (!config.isOwner(m.sender)) {
          return m.reply('❌ *Owner Only!*')
      }
      
      const confirm = m.args?.[0]?.toLowerCase()
      
      if (confirm !== 'confirm') {
          global.resetDbPending[m.sender] = Date.now()
          
          return m.reply(
              `⚠️ *ᴘᴇʀɪɴɢᴀᴛᴀɴ!*\n\n` +
              `> Ye hoga delete kar raha Sab data:\n` +
              `> • Data user\n` +
              `> • Data group\n` +
              `> • Data clan\n` +
              `> • Sab aadad-o-shumar\n\n` +
              `╭┈┈⬡「 ⚠️ *ᴋᴏɴғɪʀᴍᴀsɪ* 」\n` +
              `┃ Type karein: *.resetdb confirm*\n` +
              `┃ mein 60 second\n` +
              `╰┈┈┈┈┈┈┈┈⬡\n\n` +
              `> ❌ Action ye Nahi Sakta hai cancelled!`
          )
      }
      
      const pending = global.resetDbPending[m.sender]
      if (!pending || (Date.now() - pending) > 60000) {
          delete global.resetDbPending[m.sender]
          return m.reply(`❌ Timeout! Type karein *.resetdb* repeat ke liye start kar raha hai.`)
      }
      
      delete global.resetDbPending[m.sender]
      
      try {
          const dbPath = path.join(process.cwd(), 'database', 'db.json')
          const backupPath = path.join(process.cwd(), 'database', `db_backup_${Date.now()}.json`)
          
          if (fs.existsSync(dbPath)) {
              fs.copyFileSync(dbPath, backupPath)
          }
          
          const db = getDatabase()
          
          let userCount = 0
          let groupCount = 0
          let clanCount = 0
          
          if (db.db?.data?.users) {
              userCount = Object.keys(db.db.data.users).length
              db.db.data.users = {}
          }
          
          if (db.db?.data?.groups) {
              groupCount = Object.keys(db.db.data.groups).length
              db.db.data.groups = {}
          }
          
          if (db.db?.data?.clans) {
              clanCount = Object.keys(db.db.data.clans).length
              db.db.data.clans = {}
          }
          
          await db.save()
          
          await m.reply(
              `✅ *ᴅᴀᴛᴀʙᴀsᴇ ᴅɪʀᴇsᴇᴛ!*\n\n` +
              `╭┈┈⬡「 📊 *ᴅᴀᴛᴀ ᴅɪʜᴀᴘᴜs* 」\n` +
              `┃ 👤 Users: ${userCount}\n` +
              `┃ 👥 Groups: ${groupCount}\n` +
              `┃ ⚔️ Clans: ${clanCount}\n` +
              `╰┈┈┈┈┈┈┈┈⬡\n\n` +
              `> Backup save hota hai mein:\n` +
              `> \`${path.basename(backupPath)}\``
          )
          
      } catch (error) {
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// owner/Trash — ek file: metadata + code feature (gabungan se engine3/plugins/owner/Trash.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "Trash",
  "command": [
    "sampah",
    "clearsampah",
    "cleartemp",
    "deltemp"
  ],
  "category": "owner",
  "desc": "Delete kar raha hai tamam Trash mein temp",
  "usage": ".sampah",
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
module.exports = __hm.plugin("owner/sampah", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sampah.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'sampah',
      alias: ['clearsampah', 'cleartemp', 'deltemp'],
      category: 'owner',
      description: 'Delete kar raha sab Trash mein temp',
      usage: '.sampah',
      example: '.sampah',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 60,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const tempPath = path.join(process.cwd(), 'temp')
  
      if (!fs.existsSync(tempPath)) {
          return m.reply('❌ Folder temp nahi mila!')
      }
  
      await m.react('🗑️')
  
      try {
          const files = fs.readdirSync(tempPath)
  
          if (!files.length) {
              return m.reply('📁 Folder temp ho chuka khali!')
          }
  
          let deleted = 0
  
          for (const file of files) {
              const filePath = path.join(tempPath, file)
  
              fs.rmSync(filePath, { recursive: true, force: true })
              deleted++
          }
  
          await m.react('✅')
          await m.reply(
              `🗑️ *TEMP CLEANED!*\n\n` +
              `> Total file/folder delete kiya gaya: *${deleted}*`
          )
  
      } catch (error) {
          await m.react('☢')
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

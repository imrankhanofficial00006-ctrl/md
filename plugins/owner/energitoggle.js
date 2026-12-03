// cr: Abdul MD
// owner/energitoggle — ek file: metadata + code feature (gabungan se engine7/plugins/owner/energitoggle.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "offenergi",
  "command": [
    "offenergi",
    "onenergi"
  ],
  "category": "owner",
  "desc": "Enable/disable System Energy",
  "usage": ".disableenergi ya .enableenergi",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/energitoggle", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/energitoggle.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: ['disableenergi', 'enableenergi'],
      alias: ['offenergi', 'onenergi'],
      category: 'owner',
      description: 'Enable/disable System taqat',
      usage: '.disableenergi ya .enableenergi',
      example: '.disableenergi',
      isOwner: true,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const db = getDatabase()
      const cmd = m.command.toLowerCase()
      const isEnable = ['enableenergi', 'onenergi'].includes(cmd)
  
      db.setting('Energy', isEnable)
      db.save()
  
      await m.react(isEnable ? '⚡' : '🔌')
      return m.reply(
          isEnable
              ? '⚡ *sɪsᴛᴇᴍ ᴇɴᴇʀɢɪ ᴅɪᴀᴋᴛɪꜰᴋᴀɴ*\n\n> Har command abhi requires Energy.'
              : '🔌 *sɪsᴛᴇᴍ ᴇɴᴇʀɢɪ ᴅɪɴᴏɴᴀᴋᴛɪꜰᴋᴀɴ*\n\n> Command nahi dobara needs Energy.'
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

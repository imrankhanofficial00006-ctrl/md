// cr: Abdul MD
// owner/resetlimitdefault — ek file: metadata + code feature (gabungan se engine3/plugins/owner/resetlimitdefault.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "resetlimitdefault",
  "command": [
    "resetlimitdefault",
    "defaultlimitreset"
  ],
  "category": "owner",
  "desc": "Reset default limit ke config asli",
  "usage": ".resetlimitdefault",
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
module.exports = __hm.plugin("owner/resetlimitdefault", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/resetlimitdefault.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const pluginConfig = {
      name: 'resetlimitdefault',
      alias: ['defaultlimitreset'],
      category: 'owner',
      description: 'Reset default limit ke config asli',
      usage: '.resetlimitdefault',
      example: '.resetlimitdefault',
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
      const configDefault = config.limits?.default || 25
      
      db.setting('defaultLimit', null)
      
      await m.reply(
          `✅ *ʙᴇʀʜᴀsɪʟ*\n\n` +
          `> Default limit direset ke config: \`${configDefault}\`\n` +
          `> User naya hoga mila limit se config`
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

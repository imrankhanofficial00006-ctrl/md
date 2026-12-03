// cr: Abdul MD
// group/resetlinkgc — ek file: metadata + code feature (gabungan se engine3/plugins/group/resetlinkgc.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "resetlinkgc",
  "command": [
    "resetlinkgc",
    "revokelink",
    "newlink"
  ],
  "category": "group",
  "desc": "Reset link invite Group",
  "usage": ".resetlinkgc",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 60,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/resetlinkgc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/resetlinkgc.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'resetlinkgc',
      alias: ['resetlink', 'revokelink', 'newlink'],
      category: 'group',
      description: 'Reset link invite group',
      usage: '.resetlinkgc',
      example: '.resetlinkgc',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 60,
      energi: 0,
      isEnabled: true,
      isAdmin: true,
      isBotAdmin: true
  }
  
  async function handler(m, { sock }) {
      m.react('🔄')
      
      try {
          await sock.groupRevokeInvite(m.chat)
          
          m.react('✅')
          m.reply(`✅ *ʟɪɴᴋ ɢʀᴜᴘ ᴅɪʀᴇsᴇᴛ*\nLink group purana ho chuka nahi valid hai.\nUse karein \`${m.prefix}linkgc\` ke liye hasil kar raha hai link naya.`)
          
      } catch (err) {
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

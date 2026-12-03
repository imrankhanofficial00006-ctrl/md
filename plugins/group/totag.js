// cr: Abdul MD
// group/totag — ek file: metadata + code feature (gabungan se engine3/plugins/group/totag.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "totag",
  "command": [
    "tagall2",
    "mentionall"
  ],
  "category": "group",
  "desc": "Tag tamam member ke sath reply Message",
  "usage": ".totag (reply Message)",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 30,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/totag", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/totag.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'totag',
      alias: ['tagall2', 'mentionall'],
      category: 'group',
      description: 'Tag sab member ke sath reply paigham',
      usage: '.totag (reply paigham)',
      example: '.totag',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 30,
      energi: 0,
      isEnabled: true,
      isAdmin: true,
      isBotAdmin: true
  }
  
  async function handler(m, { sock }) {
      if (!m.quoted) {
          return m.reply(
              `📢 *ᴛᴏᴛᴀɢ*\n\n` +
              `> Paigham ko reply karein jo chahte hain di-forward ke sab member\n\n` +
              `> Misaal: Paigham ko reply karein phir type karein \`${m.prefix}totag\``
          )
      }
      
      m.react('📢')
      
      try {
          const participants = m.groupMembers || []
          
          if (!participants || participants.length === 0) {
              return m.reply(`❌ Nakaam hasil kar raha hai data member group`)
          }
          
          const users = participants
              .map(u => u.id || u.jid || u)
              .filter(v => v && v !== sock.user?.jid && v !== sock.user?.id)
          
          await sock.sendMessage(m.chat, {
              forward: m.quoted.fakeObj || m.quoted,
              mentions: users
          })
          
          m.react('✅')
          
      } catch (err) {
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

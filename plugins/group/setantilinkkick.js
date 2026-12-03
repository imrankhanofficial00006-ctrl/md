// cr: Abdul MD
// group/setantilinkkick — ek file: metadata + code feature (gabungan se engine7/plugins/group/setantilinkkick.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "setantilinkkick",
  "command": [
    "setantilinkkick",
    "setalkick",
    "setlinkkick",
    "setantlinkkick"
  ],
  "category": "group",
  "desc": "Change Limit Warning AntiLinkKick",
  "usage": ".setantilinkkick <1-20>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/setantilinkkick", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setantilinkkick.js'
  const __hmExports = {};
  /*
 ╔══════════════════════════════════════════════╗
 ║ 👑 Abdul MD 𝑴𝑫 — GROUP SECURITY ║
 ╚══════════════════════════════════════════════╝
 
 Feature By: Abdul MD
 */
  
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
      name: 'setantilinkkick',
      alias: ['setalkick', 'setlinkkick', 'setantlinkkick'],
      category: 'group',
      description: 'Change limit warning AntiLinkKick',
      usage: '.setantilinkkick <1-20>',
      example: '.setantilinkkick 5',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: true,
      isBotAdmin: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const value = Number.parseInt(m.args?.[0], 10)
      if (!Number.isInteger(value) || value < 1 || value > 20) {
          const db = getDatabase()
          const group = db.getGroup(m.chat) || {}
          const current = Number.parseInt(group.antilinkKickLimit, 10) || 3
          return m.reply(`⚠️ Limit zaroori hai number *1-20*.\n> Limit waqt ye: *${current}x*\n> Misaal: *${m.prefix}setantilinkkick 5*`)
      }
  
      const db = getDatabase()
      db.setGroup(m.chat, { antilinkKickLimit: value })
      return m.reply(`✅ *Limit AntiLinkKick tabdeel kiya gaya*\n> Abhi member hoga mein-kick waqt mencapai *${value}x* violation.`)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

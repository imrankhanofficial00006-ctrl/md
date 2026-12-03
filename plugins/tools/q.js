// cr: Abdul MD
// owner/q — ek file: metadata + code feature (gabungan se engine3/plugins/owner/q.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "q",
  "command": [
    "quoted",
    "inspect"
  ],
  "category": "tools",
  "desc": "Lein JSON message se Message jo direply",
  "usage": ".q (reply Message)",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/q", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/q.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const util = __hmDef(require("util"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'q',
      alias: ['quoted', 'inspect'],
      category: 'tools',
      description: 'Lein JSON paigham se paigham jo direply',
      usage: '.q (reply paigham)',
      isOwner: true,
      cooldown: 3,
      isEnabled: true
  }
  
  async function handler(m) {
      if (!m.quoted) {
          return m.reply('❌ *Paigham ko reply karein jo chahte hain di-inspect*')
      }
  
      try {
          const quoted = m.quoted || {}
  
          await m.reply(JSON.stringify(quoted, null, 2))
      } catch (err) {
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

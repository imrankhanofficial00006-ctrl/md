// cr: Abdul MD
// main/tqto2 — ek file: metadata + code feature (gabungan se engine7/plugins/main/tqto2.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "tqto2",
  "command": [
    "tqto2",
    "thanksto2",
    "credits2",
    "kredit2"
  ],
  "category": "info",
  "desc": "Show kar raha hai List kontributor bot",
  "usage": ".tqto2",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/tqto2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tqto2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  
  const pluginConfig = {
      name: 'tqto2',
      alias: ['thanksto2', 'credits2', 'kredit2'],
      category: 'info',
      description: 'Show kar raha hai list kontributor bot',
      usage: '.tqto2',
      example: '.tqto2',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const credits = [
          { name: 'Abdul MD', role: 'Developer', icon: '👨‍💻' }
      ]
  
      await m.reply(`🍟 *Neeche diye gaye ye hai shakhs-shakhs jo berkontribusi Bot mein ${config.bot?.name || 'Abdul MD'}*
  
  ${credits.map((c, i) => `*${i + 1}*. *${c.name}* [ ${c.icon} ${c.role} ]`).join('\n')}`)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

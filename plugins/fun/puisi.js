// cr: Abdul MD
// fun/Poetry — ek file: metadata + code feature (gabungan se engine3/plugins/fun/Poetry.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "Poetry",
  "command": [
    "puisi",
    "puisiku",
    "sajak"
  ],
  "category": "fun",
  "desc": "Random Poetry Indonesia",
  "usage": ".puisi",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [
      "neoxr"
    ],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/puisi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/puisi.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { f } = require("../../lib/ext/src/lib/haimiya-http.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const NEOXR_APIKEY = config.APIkey?.neoxr || ''
  
  const pluginConfig = {
      name: 'puisi',
      alias: ['puisiku', 'sajak'],
      category: 'fun',
      description: 'Random Poetry Indonesia',
      usage: '.puisi',
      example: '.puisi',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      m.react('🕕')
      
      try {
          const res = await f(`https://api.neoxr.eu/api/puisi?apikey=${NEOXR_APIKEY}`)
          
          if (!res.status || !res.data?.text) {
              m.react('❌')
              return m.reply(`❌ Nakaam fetch kar raha hai Poetry`)
          }
          
          const text = res.data.text
          await m.reply(text)
          m.react('✅')
          
      } catch (err) {
          m.react('☢')
          return m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

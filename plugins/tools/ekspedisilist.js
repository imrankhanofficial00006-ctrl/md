// cr: Abdul MD
// tools/ekspedisilist — ek file: metadata + code feature (gabungan se engine7/plugins/tools/ekspedisilist.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "ekspedisilist",
  "command": [
    "ekspedisilist"
  ],
  "category": "tools",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/ekspedisilist", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ekspedisilist.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const pluginConfig = {
    name: "ekspedisilist",
    alias: [],
    category: "tools",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
      const conn = sock;
    const ekspedisi = [
      'shopee-express', 'ninja', 'lion-parcel', 'pos-indonesia', 'tiki',
      'acommerce', 'gtl-goto-logistics', 'paxel', 'sap-express', 'indah-logistik-cargo',
      'lazada-express-lex', 'lazada-logistics', 'janio-asia', 'jet-express', 'pcp-express',
      'pt-ncs', 'nss-express', 'grab-express', 'rcl-red-carpet-logistics', 'qrim-express',
      'ark-xpress', 'standard-express-lwe', 'luar-negeri-bea-cukai'
    ]
  
    let teks = `📦 *List Expedition jo Available:*\n\n${ekspedisi.map(v => `• ${v}`).join('\n')}`
  
    await conn.reply(m.chat, teks, m)
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

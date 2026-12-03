// cr: Abdul MD
// ai/kimi — ek file: metadata + code feature (gabungan se engine7/plugins/ai/kimi.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "kimi",
  "command": [
    "kimi"
  ],
  "category": "ai",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/kimi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kimi.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const pluginConfig = {
    name: "kimi",
    alias: [],
    category: "ai",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
      const conn = sock;
    if (!text) return m.reply('Meherbani kar ke Question likhein!\nExample: .kimi kya wo bot wa')
  
    try {
      let res = await fetch(`https://api.zenzxz.my.id/api/ai/kimi?query=${encodeURIComponent(text)}`)
      let json = await res.json()
      let hasil = json?.data?.response || json?.response || 'Maujood nahi hai Response se AI.'
      m.reply(hasil)
    } catch (e) {
      m.reply('yahh error.')
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

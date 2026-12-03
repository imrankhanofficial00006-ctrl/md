// cr: Abdul MD
// info/callingcode — ek file: metadata + code feature (gabungan se engine7/plugins/info/callingcode.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "callingcode",
  "command": [
    "callingcode"
  ],
  "category": "info",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/info").split('\\').join('/')
module.exports = __hm.plugin("info/callingcode", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/callingcode.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  const pluginConfig = {
    name: "callingcode",
    alias: [],
    category: "info",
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
  
  async function handler(m, { text, prefix, command }) {
      const usedPrefix = prefix || m.prefix || ".";
    if (!text) return m.reply(`Misaal: ${usedPrefix}${command} 62`)
  
    try {
      let url = API('lol', '/api/callingcode/' + text)
      let res = await fetch(url)
      let json = await res.json()
  
      if (json.status !== 200) throw 'API Error'
  
      let d = json.result
  
      let msg = `
 📞 *Calling Code Information*
 
 🌍 Country : ${d.name}
 📱 Code Telp : +${d.callingCodes.join(', ')}
 🏙️ Mother City : ${d.capital}
  🗺️ Region      : ${d.region}
  🔖 ISO2        : ${d.alpha2Code}
  🔖 ISO3        : ${d.alpha3Code}
  🌐 Domain      : ${d.topLevelDomain.join(', ')}
  `.trim()
  
      m.reply(msg)
  
    } catch (e) {
      m.reply('Code nahi mila ya API ho raha error')
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

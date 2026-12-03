// cr: Abdul MD
// fun/kerangajaib — ek file: metadata + code feature (gabungan se engine7/plugins/fun/kerangajaib.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "kulitkerang",
  "command": [
    "kulitkerang",
    "ajaib"
  ],
  "category": "fun",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/kerangajaib", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kerangajaib.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const pluginConfig = {
    name: "kulitkerang",
    alias: ["ajaib"],
    category: "fun",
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
  
  async function handler(m, { text, command, prefix }) {
      const usedPrefix = prefix || m.prefix || ".";
      if (!text) throw `Use misaal ${usedPrefix}${command} i'm alien?`
      m.reply(`"${[
          'Mungkin suatu hari',
          'Nahi bhi',
          'Nahi keduanya',
          'Kurasa nahi',
          'Ya',
          'Try karein Ask dobara',
          'Tidak ada'
      ].getRandom()}."`)
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

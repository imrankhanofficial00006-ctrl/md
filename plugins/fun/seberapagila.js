// cr: Abdul MD
// fun/seberapagila — ek file: metadata + code feature (gabungan se engine7/plugins/fun/seberapagila.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "seberapagila",
  "command": [
    "seberapagila"
  ],
  "category": "fun",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/seberapagila", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/seberapagila.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const pluginConfig = {
    name: "seberapagila",
    alias: [],
    category: "fun",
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
  
  async function handler(m, { text }) {
    const nama = text || m.pushName || 'Aap'
    const persen = Math.floor(Math.random() * 101)
  
    const komentar = [
      'Normal... kayak batu bata.',
      'Agak nyeleneh, lekin abhi bhi sakta invited diskusi.',
      'Ho chuka start karein ngaco, tolong dijaga.',
      'Wah ye gila sahi, cocok enter karein House hasna.',
      'Level God... gila lekin awesome.',
      'Gila bohot, sampe bot sirf sar dard read karein chat aap.',
      'Lagta hai ho chuka nahi sakta diselamatkan 😭',
      'Aap waras, lekin sirf agar sleep.',
      'Gila mein chup... serem bohot aap.',
      'Gila bergaya profesional. Respect.'
    ]
  
    const kata = komentar[Math.floor(Math.random() * komentar.length)]
  
    m.reply(`🧠 *Tes Kegilaan Din Ye*\n\n👤 Naam: *${nama}*\n📊 Level Gila: *${persen}%*\n🗯️ Comment: *${kata}*`)
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

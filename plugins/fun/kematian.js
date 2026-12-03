// cr: Abdul MD
// fun/Death — ek file: metadata + code feature (gabungan se engine7/plugins/fun/Death.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "Death",
  "command": [
    "kematian"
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
module.exports = __hm.plugin("fun/kematian", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kematian.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  function getRandomDate() {
    const now = new Date()
    const future = new Date(now.getFullYear() + 70, 0, 1)
    const deathTime = new Date(now.getTime() + Math.random() * (future.getTime() - now.getTime()))
    return deathTime.toDateString()
  }
  
  const pluginConfig = {
    name: "kematian",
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
  
    const sebab = [
      'keracunan cilok expired 😵',
      'ditabrak Car odading 😩',
      'terpeleset mein Bathroom pas gaana dangdut 🚿🎤',
      'kecanduan scrolling TikTok 48 jam nonstop 📱💀',
      'ngambek sama bot khud lagatar putus asa 😭',
      'kelamaan jomblo sampe Body disappeared 🫥',
      'eat mie use karein Coffee aur Milk 🤢',
      'diculik alien lagatar dikira Material eksperimen 👽🔬',
      'hit karma kyunki pasand nyolong meme 🙃',
      'ketawa ngakak sampai lupa napas 😂'
    ]
  
    let tanggal = getRandomDate()
    let penyebab = sebab[Math.floor(Math.random() * sebab.length)]
  
    m.reply(`💀 *Ramalan Death*\n\n📛 Naam: *${nama}*\n🗓️ Tareekh: *${tanggal}*\n⚰️ Penyebab: *${penyebab}*`)
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

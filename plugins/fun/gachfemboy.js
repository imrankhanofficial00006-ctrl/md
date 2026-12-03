// cr: Abdul MD
// fun/gachfemboy — ek file: metadata + code feature (gabungan se engine7/plugins/fun/gachfemboy.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "gachafemboy",
  "command": [
    "gachafemboy"
  ],
  "category": "fun",
  "desc": "Gacha femboy anime random",
  "usage": ".gachafemboy",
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
module.exports = __hm.plugin("fun/gachfemboy", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gachfemboy.js'
  const __hmExports = {};
  const pluginConfig = {
      name: "gachafemboy",
      category: "fun",
      description: "Gacha femboy anime random",
      usage: ".gachafemboy",
      cooldown: 3,
      isEnabled: true
  }
  
  const femboyList = [
  
  "Astolfo",
  "Felix Argyle",
  "Hideri Kanzaki",
  "Ruka Urushibara",
  "Gasper Vladi",
  "Saika Totsuka",
  "Nagisa Shiota",
  "Chihiro Fujisaki",
  "Ritsu Sohma",
  "Kurapika",
  "Haku",
  "Abdul MD Tempest",
  "Hideyoshi Kinoshita",
  "Tetra",
  "Juuzou Suzuya",
  "Armin Arlert",
  "Kalluto Zoldyck",
  "Alluka Zoldyck",
  "Gowther",
  "Mare Bello Fiore",
  "Bridget",
  "Venti",
  "Lyney",
  "Xingqiu",
  "Shun Kaidou",
  "Kazuto Kirigaya (GGO Avatar)",
  "Chihiro Fujisaki",
  "Hideyoshi",
  "Saika Totsuka",
  "Felix Argyle",
  "Astolfo Rider",
  "Gasper Vladi",
  "Haku (Naruto)",
  "Nagisa Shiota",
  "Abdul MD Human Form"
  
  ]
  
  async function handler(m){
  
  const name = m.pushName || "Darling"
  const femboy = femboyList[Math.floor(Math.random()*femboyList.length)]
  const love = Math.floor(Math.random()*101)
  
  const statusList = [
  "💖 Terpesona",
  "💘 Banayein Confused Gender",
  "💕 Cute Bohot",
  "💞 Bohot zyada Khoobsurat",
  "🔥 Femboy Idaman",
  "😳 Kamu Tertipu"
  ]
  
  const status = statusList[Math.floor(Math.random()*statusList.length)]
  
  const responses = [
  
  `╔═══『 🌸 *GACHA FEMBOY* 』═══╗
  ┃
  ┃ 👤 Player : *${name}*
  ┃ 🎀 Femboy : *${femboy}*
  ┃
  ┃ 💖 Love Meter : *${love}%*
  ┃ 📊 Status : *${status}*
 ┃
 ┃ Mubarak aap sakta hai
 ┃ femboy anime 😳
 ┃
 ╚════════════════════╝`,
  
  `┏━━━〔 🎀 *FEMBOY FOUND* 〕━━━┓
  ┃
  ┃ 👤 *${name}*
  ┃ 💕 *${femboy}*
  ┃
  ┃ 💘 Kecocokan : *${love}%*
  ┃ 📊 Status : *${status}*
 ┃
 ┃ Khoobsurat... eh ladka 🗿
 ┃
 ┗━━━━━━━━━━━━━━━━━━┛`,
  
  `╭────〔 🌸 *TRAP DETECTED* 〕────╮
  │
  │ 👤 Player : *${name}*
  │ 🎀 Character : *${femboy}*
  │
  │ 💓 Love Level : *${love}%*
  │ 📊 Status : *${status}*
 │
 │ Dhyaan se...
 │ sakta hai banayein confused 😏
 │
 ╰──────────────────────╯`,
  
  `╔═══〔 🤨 *Warning* 〕═══╗
  ║
  ║ 👤 Player : *${name}*
  ║ 🎀 Character : *${femboy}*
  ║
  ║ 💖 Love : *${love}%*
 ║
 ║ 🤨 Aap nahi belok
 ║ baad mein na?
 ║
 ║ 🗿 Umeed hai abhi bhi
 ║ straight ya bro...
 ║
 ╚════════════════════╝`
  
  ]
  
  const reply = responses[Math.floor(Math.random()*responses.length)]
  
  await m.reply(reply)
  
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

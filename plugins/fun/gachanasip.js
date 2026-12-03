// cr: Abdul MD
// fun/gachanasip — ek file: metadata + code feature (gabungan se engine7/plugins/fun/gachanasip.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "gachanasip",
  "command": [
    "gachanasip"
  ],
  "category": "fun",
  "desc": "Random nasip / hoki / Luck banayein user",
  "usage": ".gachanasip",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/gachanasip", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gachanasip.js'
  const __hmExports = {};
  const pluginConfig = {
      name: "gachanasip",
      category: "fun",
      description: "Random nasip / hoki / Luck banayein user",
      usage: ".gachanasip",
      isEnabled: true
  }
  
  // List nasip / hoki / sial funny
  const nasipList = [
  "Hari ini hoki banget, rezeki nyangkut di jalan 😎",
  "Thora sial, dhyaan se ke sath Object tez 🗡️",
  "Nasip normal sirf, lekin senyummu Sweet ❤️",
  "Rejeki aaya nahi terduga, Ready-Ready muskurahat 😏",
  "Aaj bohot godaan, lekin aap strong 💪",
  "Nasip accha, possibility sakta Reward chota 🎁",
  "Thora sial, bhoolna mat le jao Umbrella ☂️",
  "Nasip crazy! Log Pyaar ho gaya sama aap aaj 🥰",
  "Peruntungan up, lekin mat arrogant ya 😉",
  "Nasip netral, santai aja dan nikmati hari 😎"
  ]
  
  async function handler(m){
      const name = m.pushName || "Darling"
      const nasip = nasipList[Math.floor(Math.random()*nasipList.length)]
  
      const responses = [
  `╭─〔 💖 Abdul MD GACHA NASIP 💖 〕─╮
 │ Darling, ye nasipmu din ye 😋
 │
 │ 👤 Player : *${name}*
  │ 🍀 Nasip : *${nasip}*
 │
 │ Ara ara~ umeed hai harimu menyenangkan ❤️
 ╰────────────`,
  
  `╔═══『 💞 NASIP GACHA 』═══╗
  ┃ Darling, yuk check karein nasipmu!
  ┃
  ┃ 👤 Player : *${name}*
  ┃ 🌟 Nasip : *${nasip}*
 ┃
 ┃ Ara ara~ umeed hai hoki lagatar 😏
 ╚════════════════════╝`,
  
  `┏━━━〔 💫 NASIPMU 〕━━━┓
  ┃
  ┃ 👤 Player : *${name}*
  ┃ 🎲 Nasip : *${nasip}*
 ┃
 ┃ Ara ara~ umeed hai rezeki & hoki hamesha menyertaimu 🗿
 ┗━━━━━━━━━━━━━━━━━━┛`
      ]
  
      const reply = responses[Math.floor(Math.random()*responses.length)]
      await m.reply(reply)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

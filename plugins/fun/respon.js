// cr: Abdul MD
// fun/respon — ek file: metadata + code feature (gabungan se engine7/plugins/fun/respon.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "autoabdul",
  "command": [
    "autoabdul"
  ],
  "category": "fun",
  "desc": "Auto respon agar maujood hai jo mentioning Abdul MD",
  "usage": ".autoabdul on/off",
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
module.exports = __hm.plugin("fun/respon", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/respon.js'
  const __hmExports = {};
  const pluginConfig = {
      name: "autoabdul",
      alias: [],
      category: "fun",
      description: "Auto respon agar maujood hai jo mentioning Abdul MD",
      usage: ".autoabdul on/off",
      example: ".autoabdul on",
      cooldown: 3
  }
  
  // global agar nahi reset waqt hot reload
  if (!global.autoHaimiya) global.autoHaimiya = false
  
  async function handler(m) {
  
      const text = (m.text || "").toLowerCase()
      const args = text.split(" ")[1]
  
      if (!args) {
          return m.reply(
  `╭─〔 ❤️ Abdul MD AUTO RESPON 〕
  │
  │ 📌 Command:
  │ • .autohaimiya on
  │ • .autohaimiya off
 │
 │ Abdul MD hoga automatic
 │ merespon agar namanya kaha jata hai.
 │
 ╰────────────`
          )
      }
  
      if (args === "on") {
          global.autoHaimiya = true
  
          return m.reply(
  `╭─〔 ❤️ Abdul MD 〕
 │
 │ Ara ara~
 │ Auto respon abhi *On*
 │
 │ Panggil main kab sirf
 │ Darling~
 │
 ╰────────────`
          )
      }
  
      if (args === "off") {
          global.autoHaimiya = false
  
          return m.reply(
  `╭─〔 Abdul MD 〕
 │
 │ Hmph!
 │ Auto respon turned OFF.
 │
 │ Allah Hafiz Darling~
 │
 ╰────────────`
          )
      }
  
  }
  
  async function before(m, { sock }) {
  
      if (!global.autoHaimiya) return
  
      const text = (m.text || "").toLowerCase()
  
      const trigger = [
  
          "Abdul MD",
          "Abdul MD",
          "02",
          "Abdul MD",
          "zero2",
          "Abdul MD ai",
          "Abdul MD ai",
          "bot Abdul MD",
          "Abdul MD bot",
          "02 ai",
          "darling Abdul MD",
          "haimiyaoo",
          "Haimiyaoo",
          "02 darling",
          "Abdul MD chan",
          "haimiya-chan"
  
      ]
  
      if (!trigger.some(v => text.includes(v))) return
  
      const name = m.pushName || "Darling"
  
      const respon = [
  
  `╭─〔 ❤️ Abdul MD 〕
  │
  │ Ara ara~
  │ ${name} memanggilku?
 │
 │ Maujood hai jo sakta hai
 │ Abdul MD help karein?
 │
 ╰────────────`,
  
  `╭─〔 Abdul MD 〕
 │
 │ Fufu~
 │ Main sun raha hai
 │ namaku kaha jata hai.
 │
 │ Salam ${name}.
  │
  ╰────────────`,
  
  `╭─〔 Abdul MD 〕
  │
  │ Eh?
  │ ${name} yaad aa rahi hai main ya?
 │
 │ Darling funny~
 │
 ╰────────────`,
  
  `╭─〔 Abdul MD 〕
  │
  │ Ara ara~
  │ Mat panggil main
  │ sembarangan.
  │
  │ ...tapi agar aap
 │ ijazat ${name}.
  │
  ╰────────────`,
  
  `╭─〔 Abdul MD 〕
 │
 │ Hmph!
 │ Kaun jo memanggil
 │ Abdul MD?
 │
 │ Oh pata chala aap~
 │
 ╰────────────`,
  
  `╭─〔 Abdul MD 〕
  │
  │ Darling ${name}~
 │ Aap memanggilku?
 │
 │ Main aaya ❤️
 │
 ╰────────────`,
  
  `╭─〔 Abdul MD 〕
 │
 │ Fufu~
 │ Main mehsoos kar raha hai
 │ koi shakhs menyebutku.
 │
 │ Hai ${name}.
  │
  ╰────────────`,
  
  `╭─〔 Abdul MD 〕
  │
  │ Eh ${name}!
 │ Aap memanggil
 │ Abdul MD?
 │
 │ Main yahan~
 │
 ╰────────────`
  
  ]
  
      const random = respon[Math.floor(Math.random() * respon.length)]
  
      await sock.sendMessage(m.chat, { text: random }, { quoted: m })
  
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "before", { enumerable: true, get: () => before });
  return __hmExports
})

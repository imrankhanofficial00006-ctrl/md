// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayaridosti",
  command: ["shayaridosti"],
  category: "shayari",
  emoji: "🤝",
  desc: "Dosti / Yaari Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🤝 *DOSTI / YAARI SHAYARI*", ["Sache dost taqdeer se milte hain,\nJo har mushkil mein saaye ki tarah sath chalte hain.", "Yaari wo nahi jo sirf khushi mein sath de,\nAsli yaar wo hai jo gham mein kandha ban jaye.", "Dosti mein koi shart nahi hoti,\nBas dil saaf aur niyat sachi honi chahiye."], '✦ Abdul MD Shayari Hub'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarimaa",
  command: ["shayarimaa"],
  category: "shayari",
  emoji: "🤲",
  desc: "Maa Ke Liye Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🤲 *MAA KE LIYE SHAYARI*", ["Maa ki dua kabhi khali nahi jati,\nWo har bala ko apni aanchal mein rok leti hai.", "Jannat ka raasta maa ke qadmon se ho kar guzarta hai."], '✦ Abdul MD Shayari Hub'))
  }
}

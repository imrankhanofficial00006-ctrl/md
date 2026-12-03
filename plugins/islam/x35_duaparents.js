// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "duaparents",
  command: ["duaparents"],
  category: "islam",
  emoji: "❤️",
  desc: "Walidain Ke Liye Qurani Dua",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("❤️ *WALIDAIN KE LIYE QURANI DUA*", ["Rabbir-hamhuma kama rabbayani sagheera.", "Tarjuma: Aye mere Rab! Un dono par reham farma jaisa unhon ne bachpan mein meri parwarish ki."], '🕌 Abdul MD Islami Hub'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "duaeat",
  command: ["duaeat"],
  category: "islam",
  emoji: "🍽️",
  desc: "Khana Khane Se Pehle Ki Dua",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🍽️ *KHANA KHANE SE PEHLE KI DUA*", ["Bismillahi wa 'ala barakatillah.", "Agar shuru mein bhool jayein: Bismillahi awwalahu wa aakhirahu."], '🕌 Abdul MD Islami Hub'))
  }
}

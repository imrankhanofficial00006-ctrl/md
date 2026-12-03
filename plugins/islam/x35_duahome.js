// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "duahome",
  command: ["duahome"],
  category: "islam",
  emoji: "🏠",
  desc: "Ghar Se Nikalne Ki Dua",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🏠 *GHAR SE NIKALNE KI DUA*", ["Bismillahi tawakkaltu 'alallahi wa la hawla wa la quwwata illa billah."], '🕌 Abdul MD Islami Hub'))
  }
}

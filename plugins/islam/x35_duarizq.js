// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "duarizq",
  command: ["duarizq"],
  category: "islam",
  emoji: "💎",
  desc: "Rizq-e-Halal Ki Dua",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💎 *RIZQ-E-HALAL KI DUA*", ["Allahumma inni as'aluka 'ilman nafi'an, wa rizqan tayyiban, wa 'amalan mutaqabbalan."], '🕌 Abdul MD Islami Hub'))
  }
}

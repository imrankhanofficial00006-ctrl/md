// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "duasleep",
  command: ["duasleep"],
  category: "islam",
  emoji: "🌙",
  desc: "Sone Ki Masnoon Dua",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🌙 *SONE KI MASNOON DUA*", ["Allahumma bismika amootu wa ahya.", "Tarjuma: Aye Allah! Tere hi naam se marta hoon (sota hoon) aur zinda hota hoon."], '🕌 Abdul MD Islami Hub'))
  }
}

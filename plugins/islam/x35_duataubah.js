// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "duataubah",
  command: ["duataubah"],
  category: "islam",
  emoji: "🤲",
  desc: "Istighfar & Taubah Ki Dua",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🤲 *ISTIGHFAR & TAUBAH KI DUA*", ["Astaghfirullaha rabbi min kulli zambin wa atubu ilaih.", "Sayyidul Istighfar subah shaam parhna bohat afzal hai."], '🕌 Abdul MD Islami Hub'))
  }
}

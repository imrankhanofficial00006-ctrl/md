// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "asmaulhusnaur",
  command: ["asmaulhusnaur"],
  category: "islam",
  emoji: "✨",
  desc: "Allah Ke Pyare Naam (Selected)",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("✨ *ALLAH KE PYARE NAAM (SELECTED)*", ["Ar-Rahman (Nihayat Reham Wala) | Ar-Raheem | Al-Malik | Al-Quddus | As-Salam", "Ar-Razzaq | Al-Ghafoor | Al-Wadood | Al-Hakeem | Al-Wakeel"], '🕌 Abdul MD Islami Hub'))
  }
}

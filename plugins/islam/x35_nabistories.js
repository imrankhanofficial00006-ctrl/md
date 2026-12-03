// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "nabistories",
  command: ["nabistories"],
  category: "islam",
  emoji: "🌙",
  desc: "Seerat-un-Nabi ﷺ Ke Sunehri Usool",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🌙 *SEERAT-UN-NABI ﷺ KE SUNEHRI USOOL*", ["Sachai (Sadiq), Amanatdari (Ameen), Rehmat, Sabr aur har insan ke sath husn-e-sulook."], '🕌 Abdul MD Islami Hub'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "duashifa",
  command: ["duashifa"],
  category: "islam",
  emoji: "🩹",
  desc: "Bimari Se Shifa Ki Dua",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🩹 *BIMARI SE SHIFA KI DUA*", ["Allahumma rabban-nasi azhibil-ba'sa, ishfi antash-shafi, la shifa'a illa shifa'uka."], '🕌 Abdul MD Islami Hub'))
  }
}

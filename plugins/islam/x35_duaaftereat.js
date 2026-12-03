// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "duaaftereat",
  command: ["duaaftereat"],
  category: "islam",
  emoji: "🤲",
  desc: "Khana Khane Ke Baad Ki Dua",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🤲 *KHANA KHANE KE BAAD KI DUA*", ["Alhamdulillahillazi at'amana wa saqana wa ja'alana minal muslimeen."], '🕌 Abdul MD Islami Hub'))
  }
}

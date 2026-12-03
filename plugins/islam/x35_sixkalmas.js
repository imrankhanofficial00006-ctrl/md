// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "sixkalmas",
  command: ["sixkalmas"],
  category: "islam",
  emoji: "📿",
  desc: "6 Kalmas Summary",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📿 *6 KALMAS SUMMARY*", ["1. Tayyab | 2. Shahadat | 3. Tamjeed | 4. Tauheed | 5. Istighfar | 6. Radde Kufr"], '🕌 Abdul MD Islami Hub'))
  }
}

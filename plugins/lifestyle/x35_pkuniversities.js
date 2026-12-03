// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "pkuniversities",
  command: ["pkuniversities"],
  category: "lifestyle",
  emoji: "🎓",
  desc: "Top Universities in Pakistan",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🎓 *TOP UNIVERSITIES IN PAKISTAN*", ["NUST, LUMS, FAST-NUCES, GIKI, UET Lahore, COMSATS", "Quaid-i-Azam University, IBA Karachi, Punjab University, PIEAS"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

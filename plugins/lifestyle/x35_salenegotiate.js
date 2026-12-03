// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "salenegotiate",
  command: ["salenegotiate"],
  category: "lifestyle",
  emoji: "🤝",
  desc: "Salary Negotiation Script",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🤝 *SALARY NEGOTIATION SCRIPT*", ["'I'm excited about the role. Based on my experience and market range, is there flexibility to move closer to [X]?'"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

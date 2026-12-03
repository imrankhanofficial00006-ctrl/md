// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "mathformulas",
  command: ["mathformulas"],
  category: "study",
  emoji: "📐",
  desc: "Essential Algebra Formulas",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📐 *ESSENTIAL ALGEBRA FORMULAS*", ["(a+b)² = a² + 2ab + b² | (a-b)² = a² - 2ab + b²", "a² - b² = (a+b)(a-b) | Quadratic: (-b ± √(b²-4ac))/2a", "Log: log(ab) = log a + log b"], '📚 Abdul MD Study & Code'))
  }
}

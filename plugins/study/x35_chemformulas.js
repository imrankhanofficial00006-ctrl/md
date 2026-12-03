// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "chemformulas",
  command: ["chemformulas"],
  category: "study",
  emoji: "🧪",
  desc: "Common Chemical Formulas",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🧪 *COMMON CHEMICAL FORMULAS*", ["Water: H₂O | Salt: NaCl | CO₂ | Glucose: C₆H₁₂O₆", "Sulfuric Acid: H₂SO₄ | Ammonia: NH₃ | Methane: CH₄"], '📚 Abdul MD Study & Code'))
  }
}

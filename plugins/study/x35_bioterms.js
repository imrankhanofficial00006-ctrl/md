// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "bioterms",
  command: ["bioterms"],
  category: "study",
  emoji: "🧬",
  desc: "Biology Key Terms",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🧬 *BIOLOGY KEY TERMS*", ["Mitochondria: Powerhouse of cell | DNA: Genetic blueprint", "Photosynthesis: CO₂ + H₂O + Light → Glucose + O₂", "Mitosis (growth) vs Meiosis (gametes)"], '📚 Abdul MD Study & Code'))
  }
}

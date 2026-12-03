// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "proteinlist",
  command: ["proteinlist"],
  category: "lifestyle",
  emoji: "🍗",
  desc: "High-Protein Desi Foods (per 100g)",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🍗 *HIGH-PROTEIN DESI FOODS (PER 100G)*", ["Chicken Breast: 31g | Eggs (2 large): 12g | Fish: 22g", "Daal/Lentils: 9g (cooked) | Chana: 19g | Paneer: 18g"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

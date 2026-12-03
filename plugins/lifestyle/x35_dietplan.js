// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "dietplan",
  command: ["dietplan"],
  category: "lifestyle",
  emoji: "🥗",
  desc: "Balanced Desi Healthy Diet Plan",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🥗 *BALANCED DESI HEALTHY DIET PLAN*", ["Nashta: 2 boiled eggs + brown bread/roti + chai (less sugar)", "Lunch: Grilled chicken/daal + salad + 1 Bread", "Dinner: Light soup / grilled fish / dahi + veggies"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

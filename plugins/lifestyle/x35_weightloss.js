// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "weightloss",
  command: ["weightloss"],
  category: "lifestyle",
  emoji: "📉",
  desc: "Healthy Weight Loss Rules",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📉 *HEALTHY WEIGHT LOSS RULES*", ["300–500 kcal daily calorie deficit rakhein", "High protein + 8,000–10,000 steps daily", "Liquid calories (soda/sweet juices) band karein"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "weightgain",
  command: ["weightgain"],
  category: "lifestyle",
  emoji: "📈",
  desc: "Clean Muscle/Weight Gain Tips",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📈 *CLEAN MUSCLE/WEIGHT GAIN TIPS*", ["300–400 kcal surplus + progressive strength training", "Banana peanut butter shake, eggs, chicken, oats & rice"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

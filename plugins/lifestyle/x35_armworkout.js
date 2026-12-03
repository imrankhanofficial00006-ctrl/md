// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "armworkout",
  command: ["armworkout"],
  category: "lifestyle",
  emoji: "💪",
  desc: "Biceps & Triceps Workout",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💪 *BICEPS & TRICEPS WORKOUT*", ["Barbell Curls 3x12 | Hammer Curls 3x12", "Tricep Rope Pushdown 3x12 | Overhead Extensions 3x12"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "homeworkout",
  command: ["homeworkout"],
  category: "lifestyle",
  emoji: "🏠",
  desc: "No-Equipment Home Workout",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🏠 *NO-EQUIPMENT HOME WORKOUT*", ["3x15 Pushups | 3x20 Squats | 3x12 Lunges", "3x45s Plank | 3x15 Glute Bridges | 5 min stretch"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

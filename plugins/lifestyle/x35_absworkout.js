// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "absworkout",
  command: ["absworkout"],
  category: "lifestyle",
  emoji: "🔥",
  desc: "Core & Abs Workout Routine",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🔥 *CORE & ABS WORKOUT ROUTINE*", ["3x20 Crunches | 3x15 Leg Raises | 3x20 Bicycle Crunches", "3x45s Plank | 3x30s Side Plank each side"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "legworkout",
  command: ["legworkout"],
  category: "lifestyle",
  emoji: "🦵",
  desc: "Leg Day Power Routine",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🦵 *LEG DAY POWER ROUTINE*", ["Barbell Squats 4x10 | Romanian Deadlift 4x10", "Walking Lunges 3x12 | Standing Calf Raises 4x15"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

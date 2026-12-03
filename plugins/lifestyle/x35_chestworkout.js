// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "chestworkout",
  command: ["chestworkout"],
  category: "lifestyle",
  emoji: "🏋️",
  desc: "Chest Workout Plan",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🏋️ *CHEST WORKOUT PLAN*", ["Flat Bench Press 4x10 | Incline Dumbbell Press 4x10", "Cable Flyes 3x12 | Weighted/Bodyweight Dips 3x10"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

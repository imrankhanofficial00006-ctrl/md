// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "backworkout",
  command: ["backworkout"],
  category: "lifestyle",
  emoji: "💪",
  desc: "Back & Posture Workout",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💪 *BACK & POSTURE WORKOUT*", ["Pull-Ups 4x8 | Bent-Over Barbell Rows 4x10", "Lat Pulldown 3x12 | Face Pulls 3x15"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

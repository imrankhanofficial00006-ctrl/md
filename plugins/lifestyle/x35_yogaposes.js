// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "yogaposes",
  command: ["yogaposes"],
  category: "lifestyle",
  emoji: "🧘",
  desc: "Top 5 Beginner Yoga Poses",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🧘 *TOP 5 BEGINNER YOGA POSES*", ["1. Mountain Pose | 2. Downward Dog | 3. Warrior I", "4. Cobra Pose | 5. Child's Pose — Deep breathing ke sath"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

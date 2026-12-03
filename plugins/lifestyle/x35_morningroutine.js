// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "morningroutine",
  command: ["morningroutine"],
  category: "lifestyle",
  emoji: "🌅",
  desc: "Productive Morning Routine",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🌅 *PRODUCTIVE MORNING ROUTINE*", ["Fajr / Early wake -> 1 glass water -> 15 min walk", "Top 3 daily priorities likhein -> No scrolling for 1st hour"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

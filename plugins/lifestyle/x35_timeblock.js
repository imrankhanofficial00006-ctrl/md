// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "timeblock",
  command: ["timeblock"],
  category: "lifestyle",
  emoji: "📅",
  desc: "Time Blocking Productivity",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📅 *TIME BLOCKING PRODUCTIVITY*", ["Har kaam ke liye calendar par specific time slot fix karein", "Hardest task subah sab se pehle khatam karein (Eat the Frog)"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

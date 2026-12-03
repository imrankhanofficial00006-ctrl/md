// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "pomodoroguide",
  command: ["pomodoroguide"],
  category: "lifestyle",
  emoji: "🍅",
  desc: "Pomodoro Focus Method",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🍅 *POMODORO FOCUS METHOD*", ["25 min deep focus (zero distractions) -> 5 min break", "4 rounds ke baad 20 min long break!"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

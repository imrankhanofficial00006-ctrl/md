// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "sleepguide",
  command: ["sleepguide"],
  category: "lifestyle",
  emoji: "😴",
  desc: "Better Deep Sleep Habits",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("😴 *BETTER DEEP SLEEP HABITS*", ["Sone se 1 ghanta pehle screens band karein", "Room thanda aur andhera rakhein | Caffeine 4 PM ke baad nahi"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

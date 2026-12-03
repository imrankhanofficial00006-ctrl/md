// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "hiitplan",
  command: ["hiitplan"],
  category: "lifestyle",
  emoji: "⚡",
  desc: "15-Min Fat Burn HIIT Plan",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("⚡ *15-MIN FAT BURN HIIT PLAN*", ["40 sec Jumping Jacks + 20 sec rest", "40 sec Burpees + 20 sec rest | 40 sec High Knees", "40 sec Mountain Climbers — Repeat 3 rounds!"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

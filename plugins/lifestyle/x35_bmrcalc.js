// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "bmrcalc",
  command: ["bmrcalc"],
  category: "lifestyle",
  emoji: "🔥",
  desc: "BMR & Daily Calories (TDEE) Calculator",
  usage: "<kg> <cm> <age> <m|f>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("bmr", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "tdeecalc",
  command: ["tdeecalc"],
  category: "lifestyle",
  emoji: "🔥",
  desc: "Daily TDEE Calorie Burn Calculator",
  usage: "<kg> <cm> <age> <m|f>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("bmr", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

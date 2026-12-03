// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "quadratic",
  command: ["quadratic"],
  category: "study",
  emoji: "📈",
  desc: "Quadratic Equation Solver (ax^2+bx+c=0)",
  usage: "<a> <b> <c>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("quadratic", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

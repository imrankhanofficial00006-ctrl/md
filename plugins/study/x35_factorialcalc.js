// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "factorialcalc",
  command: ["factorialcalc"],
  category: "study",
  emoji: "❗",
  desc: "BigInt Factorial Calculator (n!)",
  usage: "<n>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("factorial", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

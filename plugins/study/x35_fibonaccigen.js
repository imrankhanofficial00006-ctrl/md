// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "fibonaccigen",
  command: ["fibonaccigen"],
  category: "study",
  emoji: "🌀",
  desc: "Fibonacci Sequence Generator",
  usage: "[count]",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("fibonacci", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

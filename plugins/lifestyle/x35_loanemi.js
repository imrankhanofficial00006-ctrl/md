// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "loanemi",
  command: ["loanemi"],
  category: "lifestyle",
  emoji: "🏦",
  desc: "Monthly Loan EMI Calculator",
  usage: "<amount> <rate%> <months>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("emi", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

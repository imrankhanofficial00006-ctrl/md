// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "primecheckur",
  command: ["primecheckur"],
  category: "study",
  emoji: "🔢",
  desc: "Prime Number Checker",
  usage: "<number>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("primecheck", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "compoundint",
  command: ["compoundint"],
  category: "study",
  emoji: "💰",
  desc: "Compound Interest Calculator",
  usage: "<P> <rate%> <yrs>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("compound", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

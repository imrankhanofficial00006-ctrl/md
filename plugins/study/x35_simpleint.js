// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "simpleint",
  command: ["simpleint"],
  category: "study",
  emoji: "💵",
  desc: "Simple Interest Calculator",
  usage: "<P> <rate%> <yrs>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("simpleint", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

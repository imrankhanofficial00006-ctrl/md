// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "breakevenur",
  command: ["breakevenur"],
  category: "lifestyle",
  emoji: "⚖️",
  desc: "Business Break-Even Units Calculator",
  usage: "<fixed> <price> <varCost>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("breakeven", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

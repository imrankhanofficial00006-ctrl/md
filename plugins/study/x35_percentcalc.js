// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "percentcalc",
  command: ["percentcalc"],
  category: "study",
  emoji: "📊",
  desc: "Percentage Calculator",
  usage: "<part> <total>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("percent", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

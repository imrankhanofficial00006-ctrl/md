// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "workcalc",
  command: ["workcalc"],
  category: "study",
  emoji: "🛠️",
  desc: "Work Done Calculator (W = F * d)",
  usage: "<force> <dist>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("work", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "densitycalc",
  command: ["densitycalc"],
  category: "study",
  emoji: "🧪",
  desc: "Density Calculator (Mass / Volume)",
  usage: "<mass> <vol>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("density", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

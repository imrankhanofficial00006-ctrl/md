// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "forcecalc",
  command: ["forcecalc"],
  category: "study",
  emoji: "⚙️",
  desc: "Force Calculator (F = m * a)",
  usage: "<mass> <accel>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("force", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

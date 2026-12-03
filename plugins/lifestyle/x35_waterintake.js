// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "waterintake",
  command: ["waterintake"],
  category: "lifestyle",
  emoji: "💧",
  desc: "Daily Water Intake Calculator",
  usage: "<weight_kg>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("water", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

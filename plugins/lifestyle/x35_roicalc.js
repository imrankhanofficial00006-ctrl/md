// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "roicalc",
  command: ["roicalc"],
  category: "lifestyle",
  emoji: "💹",
  desc: "Return on Investment (ROI) Calculator",
  usage: "<invested> <returned>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("roi", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

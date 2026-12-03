// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "pythagorasur",
  command: ["pythagorasur"],
  category: "study",
  emoji: "📐",
  desc: "Pythagoras Hypotenuse Calculator",
  usage: "<a> <b>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("pythagoras", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

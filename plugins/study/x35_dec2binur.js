// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "dec2binur",
  command: ["dec2binur"],
  category: "study",
  emoji: "💻",
  desc: "Decimal to Binary Converter",
  usage: "<dec>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("dec2bin", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

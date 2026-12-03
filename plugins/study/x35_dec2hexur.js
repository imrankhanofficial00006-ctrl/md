// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "dec2hexur",
  command: ["dec2hexur"],
  category: "study",
  emoji: "🔢",
  desc: "Decimal to Hexadecimal Converter",
  usage: "<dec>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("dec2hex", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

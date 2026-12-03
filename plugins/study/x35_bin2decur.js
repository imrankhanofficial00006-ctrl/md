// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "bin2decur",
  command: ["bin2decur"],
  category: "study",
  emoji: "💻",
  desc: "Binary to Decimal Converter",
  usage: "<binary>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("bin2dec", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

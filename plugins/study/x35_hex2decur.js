// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "hex2decur",
  command: ["hex2decur"],
  category: "study",
  emoji: "🔢",
  desc: "Hexadecimal to Decimal Converter",
  usage: "<hex>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("hex2dec", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

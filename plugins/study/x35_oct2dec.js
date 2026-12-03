// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "oct2dec",
  command: ["oct2dec"],
  category: "study",
  emoji: "🔢",
  desc: "Octal to Decimal Converter",
  usage: "<octal>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("oct2dec", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

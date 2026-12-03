// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "romanconv",
  command: ["romanconv"],
  category: "study",
  emoji: "🏛️",
  desc: "Number to Roman Numerals Converter",
  usage: "<1-3999>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("roman", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

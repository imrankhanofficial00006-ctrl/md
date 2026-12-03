// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "vatcalc",
  command: ["vatcalc"],
  category: "lifestyle",
  emoji: "🧾",
  desc: "GST / VAT Tax Calculator",
  usage: "<amount> [tax%]",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("vat", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

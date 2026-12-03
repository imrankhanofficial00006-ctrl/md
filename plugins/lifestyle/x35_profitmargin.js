// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "profitmargin",
  command: ["profitmargin"],
  category: "lifestyle",
  emoji: "📈",
  desc: "Business Profit Margin & Markup",
  usage: "<cost> <sell>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("profit", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

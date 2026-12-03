// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "tipcalcur",
  command: ["tipcalcur"],
  category: "study",
  emoji: "🧾",
  desc: "Restaurant Bill & Tip Splitter",
  usage: "<bill> [tip%] [people]",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("tip", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

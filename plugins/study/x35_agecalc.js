// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "agecalc",
  command: ["agecalc"],
  category: "study",
  emoji: "🎂",
  desc: "Exact Age & Days Lived Calculator",
  usage: "<YYYY-MM-DD>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("age", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

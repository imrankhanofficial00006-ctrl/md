// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "macrosplit",
  command: ["macrosplit"],
  category: "lifestyle",
  emoji: "🥗",
  desc: "Protein/Carbs/Fat Macro Calculator",
  usage: "<calories>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("macros", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

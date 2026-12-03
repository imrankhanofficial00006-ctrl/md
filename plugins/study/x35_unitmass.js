// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "unitmass",
  command: ["unitmass"],
  category: "study",
  emoji: "⚖️",
  desc: "Mass Unit Converter (kg/g/lb/oz)",
  usage: "<val> <unit>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("unitmass", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "cgpacalc",
  command: ["cgpacalc"],
  category: "study",
  emoji: "🎓",
  desc: "Cumulative CGPA Calculator",
  usage: "<s1> <s2> ...",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("gpa", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

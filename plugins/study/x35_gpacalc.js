// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "gpacalc",
  command: ["gpacalc"],
  category: "study",
  emoji: "🎓",
  desc: "Semester GPA Calculator",
  usage: "<g1> <g2> ...",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("gpa", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

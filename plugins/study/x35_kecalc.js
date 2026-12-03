// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "kecalc",
  command: ["kecalc"],
  category: "study",
  emoji: "🚀",
  desc: "Kinetic Energy Calculator (0.5*m*v^2)",
  usage: "<mass> <vel>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("ke", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

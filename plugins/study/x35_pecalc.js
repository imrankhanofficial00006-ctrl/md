// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "pecalc",
  command: ["pecalc"],
  category: "study",
  emoji: "🏔️",
  desc: "Potential Energy Calculator (m*g*h)",
  usage: "<mass> <height>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("pe", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

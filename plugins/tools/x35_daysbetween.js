// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "daysbetween",
  command: ["daysbetween"],
  category: "tools",
  emoji: "📆",
  desc: "Do tareekhon ke darmiyan din ginein",
  usage: "<date1> <date2>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("daysbetween", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

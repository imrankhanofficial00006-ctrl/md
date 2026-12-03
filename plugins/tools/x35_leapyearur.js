// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "leapyearur",
  command: ["leapyearur"],
  category: "tools",
  emoji: "📅",
  desc: "Check karein koi saal Leap Year hai ya nahi",
  usage: "<year>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("leapyear", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

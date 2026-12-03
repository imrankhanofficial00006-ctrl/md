// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "reversewords",
  command: ["reversewords"],
  category: "tools",
  emoji: "🔁",
  desc: "Jumle ke alfaz ulta karein",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("reversewords", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "swapcase",
  command: ["swapcase"],
  category: "tools",
  emoji: "🔄",
  desc: "Upper/Lower Case Swap Karein",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("swapcase", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

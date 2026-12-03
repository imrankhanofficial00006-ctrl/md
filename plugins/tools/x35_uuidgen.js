// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "uuidgen",
  command: ["uuidgen"],
  category: "tools",
  emoji: "🆔",
  desc: "Random Secure UUID v4 Generate Karein",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runTool("uuid", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

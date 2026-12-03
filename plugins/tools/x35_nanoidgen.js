// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "nanoidgen",
  command: ["nanoidgen"],
  category: "tools",
  emoji: "🔑",
  desc: "Random 16-char NanoID Generate Karein",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runTool("nanoid", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

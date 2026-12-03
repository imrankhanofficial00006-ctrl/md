// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "sortlines",
  command: ["sortlines"],
  category: "tools",
  emoji: "📶",
  desc: "List/Lines ko A-Z sort karein",
  usage: "<a, b, c>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("sortlines", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

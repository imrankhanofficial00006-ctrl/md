// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "dedupelines",
  command: ["dedupelines"],
  category: "tools",
  emoji: "🧹",
  desc: "Duplicate lines/items hatayein",
  usage: "<a, b, a>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("dedupelines", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

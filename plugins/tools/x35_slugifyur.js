// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "slugifyur",
  command: ["slugifyur"],
  category: "tools",
  emoji: "🔗",
  desc: "Text ko URL slug mein badlein",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("slugify", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

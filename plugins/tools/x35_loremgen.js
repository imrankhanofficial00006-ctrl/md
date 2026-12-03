// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "loremgen",
  command: ["loremgen"],
  category: "tools",
  emoji: "📝",
  desc: "Lorem Ipsum Dummy Text Generator",
  usage: "[paragraphs]",
  run: async (ctx) => {
    return ctx.reply(P.runTool("lorem", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

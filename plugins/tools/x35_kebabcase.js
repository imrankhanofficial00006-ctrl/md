// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "kebabcase",
  command: ["kebabcase"],
  category: "tools",
  emoji: "🍢",
  desc: "Text ko kebab-case mein badlein",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("kebabcase", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

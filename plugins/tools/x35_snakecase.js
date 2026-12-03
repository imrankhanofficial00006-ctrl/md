// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "snakecase",
  command: ["snakecase"],
  category: "tools",
  emoji: "🐍",
  desc: "Text ko snake_case mein badlein",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("snakecase", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

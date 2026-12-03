// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "camelcase",
  command: ["camelcase"],
  category: "tools",
  emoji: "🐫",
  desc: "Text ko camelCase mein badlein",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("camelcase", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

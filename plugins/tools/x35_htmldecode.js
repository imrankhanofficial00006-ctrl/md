// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "htmldecode",
  command: ["htmldecode"],
  category: "tools",
  emoji: "🏷️",
  desc: "Escaped HTML ko normal karein",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("htmldecode", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "htmlencode",
  command: ["htmlencode"],
  category: "tools",
  emoji: "🏷️",
  desc: "HTML special chars escape karein",
  usage: "<html>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("htmlencode", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

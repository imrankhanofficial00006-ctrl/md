// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "jsonmini",
  command: ["jsonmini"],
  category: "tools",
  emoji: "🗜️",
  desc: "JSON ko minify/compact karein",
  usage: "<json>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("jsonmini", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

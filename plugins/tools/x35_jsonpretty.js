// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "jsonpretty",
  command: ["jsonpretty"],
  category: "tools",
  emoji: "📋",
  desc: "JSON ko clean formatted banayein",
  usage: "<json>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("jsonpretty", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

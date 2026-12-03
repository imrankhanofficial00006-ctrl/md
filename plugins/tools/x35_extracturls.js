// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "extracturls",
  command: ["extracturls"],
  category: "tools",
  emoji: "🔗",
  desc: "Text mein se tamam links nikalein",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("extracturls", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

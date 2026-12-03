// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "date2epoch",
  command: ["date2epoch"],
  category: "tools",
  emoji: "⏱️",
  desc: "Date ko Unix Epoch Timestamp mein badlein",
  usage: "<YYYY-MM-DD>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("date2epoch", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

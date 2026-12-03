// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "dayofweek",
  command: ["dayofweek"],
  category: "tools",
  emoji: "📅",
  desc: "Kisi bhi tareekh ka din maloom karein",
  usage: "<YYYY-MM-DD>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("dayofweek", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

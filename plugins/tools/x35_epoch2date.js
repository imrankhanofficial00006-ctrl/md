// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "epoch2date",
  command: ["epoch2date"],
  category: "tools",
  emoji: "📅",
  desc: "Unix Epoch ko Readable Date mein badlein",
  usage: "<timestamp>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("epoch2date", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

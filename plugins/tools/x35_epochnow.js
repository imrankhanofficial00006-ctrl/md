// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "epochnow",
  command: ["epochnow"],
  category: "tools",
  emoji: "⏱️",
  desc: "Current Unix Epoch Timestamp",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runTool("epochnow", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

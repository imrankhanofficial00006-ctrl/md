// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "passstrengthur",
  command: ["passstrengthur"],
  category: "tools",
  emoji: "🔐",
  desc: "Apne Password ki Strength Check Karein",
  usage: "<password>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("passstrength", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

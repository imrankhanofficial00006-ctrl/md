// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "passgen2",
  command: ["passgen2"],
  category: "tools",
  emoji: "🔐",
  desc: "Strong Random Password Generator",
  usage: "[length]",
  run: async (ctx) => {
    return ctx.reply(P.runTool("passgen2", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

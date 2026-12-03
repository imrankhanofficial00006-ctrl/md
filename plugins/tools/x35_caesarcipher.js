// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "caesarcipher",
  command: ["caesarcipher"],
  category: "tools",
  emoji: "🛡️",
  desc: "Caesar Cipher Shift Encoder",
  usage: "<shift> <text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("caesar", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

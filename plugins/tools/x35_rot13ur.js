// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rot13ur",
  command: ["rot13ur"],
  category: "tools",
  emoji: "🔐",
  desc: "ROT13 Cipher Encode/Decode",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("rot13", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

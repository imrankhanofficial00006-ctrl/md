// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "extractnums",
  command: ["extractnums"],
  category: "tools",
  emoji: "🔢",
  desc: "Text mein se tamam numbers nikalein",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("extractnums", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

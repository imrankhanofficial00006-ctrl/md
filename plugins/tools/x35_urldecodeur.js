// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "urldecodeur",
  command: ["urldecodeur"],
  category: "tools",
  emoji: "🌐",
  desc: "URL-Encoded text decode karein",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("urldecode", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

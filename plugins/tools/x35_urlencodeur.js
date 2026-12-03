// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "urlencodeur",
  command: ["urlencodeur"],
  category: "tools",
  emoji: "🌐",
  desc: "Text ko URL-Encode karein",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("urlencode", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

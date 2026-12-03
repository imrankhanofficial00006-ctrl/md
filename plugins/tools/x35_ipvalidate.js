// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "ipvalidate",
  command: ["ipvalidate"],
  category: "tools",
  emoji: "🌐",
  desc: "IPv4 Address Valid hai ya nahi check karein",
  usage: "<ip>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("ipvalidate", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

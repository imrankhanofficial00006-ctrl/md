// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "titlecaseur",
  command: ["titlecaseur"],
  category: "tools",
  emoji: "✨",
  desc: "Har Lafz ka Pehla Harf Capital Karein",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("titlecase", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

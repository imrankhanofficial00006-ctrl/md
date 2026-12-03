// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "unitdata",
  command: ["unitdata"],
  category: "study",
  emoji: "💾",
  desc: "Digital Storage Converter (KB/MB/GB/TB)",
  usage: "<val> <unit>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("unitdata", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "csv2jsonur",
  command: ["csv2jsonur"],
  category: "tools",
  emoji: "🔄",
  desc: "CSV rows ko JSON mein convert karein",
  usage: "<csv>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("csv2json", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

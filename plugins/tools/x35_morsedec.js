// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "morsedec",
  command: ["morsedec"],
  category: "tools",
  emoji: "📡",
  desc: "Morse Code ko Text mein decode karein",
  usage: "<morse>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("morsedec", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

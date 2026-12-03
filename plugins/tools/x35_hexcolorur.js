// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "hexcolorur",
  command: ["hexcolorur"],
  category: "tools",
  emoji: "🎨",
  desc: "Random HEX & RGB Color Generate Karein",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runTool("hexcolor", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

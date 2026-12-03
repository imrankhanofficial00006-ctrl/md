// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "hex2rgb",
  command: ["hex2rgb"],
  category: "tools",
  emoji: "🎨",
  desc: "HEX color ko RGB mein badlein",
  usage: "<#RRGGBB>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("hex2rgb", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

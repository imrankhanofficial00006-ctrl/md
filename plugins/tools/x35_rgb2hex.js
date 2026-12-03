// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rgb2hex",
  command: ["rgb2hex"],
  category: "tools",
  emoji: "🎨",
  desc: "RGB color ko HEX code mein badlein",
  usage: "<r> <g> <b>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("rgb2hex", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

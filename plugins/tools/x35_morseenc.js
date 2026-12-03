// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "morseenc",
  command: ["morseenc"],
  category: "tools",
  emoji: "📡",
  desc: "Text ko Morse Code mein badlein",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("morseenc", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "charcount",
  command: ["charcount"],
  category: "study",
  emoji: "🔠",
  desc: "Character & Non-Space Counter",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("wordcount", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "wordcountur",
  command: ["wordcountur"],
  category: "study",
  emoji: "📝",
  desc: "Word, Character & Line Counter",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("wordcount", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

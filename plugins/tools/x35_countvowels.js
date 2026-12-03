// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "countvowels",
  command: ["countvowels"],
  category: "tools",
  emoji: "🔤",
  desc: "Vowels, Consonants aur Digits ginein",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("countvowels", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "anagramcheck",
  command: ["anagramcheck"],
  category: "tools",
  emoji: "🔤",
  desc: "Check karein 2 alfaz Anagram hain ya nahi",
  usage: "<w1> <w2>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("anagram", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

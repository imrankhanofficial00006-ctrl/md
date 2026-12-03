// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "palindromecheck",
  command: ["palindromecheck"],
  category: "tools",
  emoji: "🔁",
  desc: "Check karein lafz Palindrome hai ya nahi",
  usage: "<word>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("palindrome", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

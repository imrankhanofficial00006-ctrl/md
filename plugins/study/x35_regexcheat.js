// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "regexcheat",
  command: ["regexcheat"],
  category: "study",
  emoji: "🔍",
  desc: "Regex Patterns Cheat Sheet",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🔍 *REGEX PATTERNS CHEAT SHEET*", ["\\d digit, \\w word, \\s space, . any char", "+ (1+), * (0+), ? (0/1), {n,m}, ^ start, $ end", "Email: /^[\\w.-]+@[\\w.-]+\\.[a-z]{2,}$/i"], '📚 Abdul MD Study & Code'))
  }
}

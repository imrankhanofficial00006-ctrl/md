// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aireview",
  command: ["aireview"],
  category: "ai",
  emoji: "🔍",
  desc: "AI Code Reviewer",
  usage: "<code>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("🔍 *AI CODE REVIEWER*", "Review the code for bugs, security, and performance in concise bullets.", ctx.text, ctx.prefix, ctx.command))
  }
}

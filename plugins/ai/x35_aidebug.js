// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aidebug",
  command: ["aidebug"],
  category: "ai",
  emoji: "🐛",
  desc: "AI Code Bug Fixer",
  usage: "<code>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("🐛 *AI CODE BUG FIXER*", "Identify bugs in the code and provide the clean fixed code concisely.", ctx.text, ctx.prefix, ctx.command))
  }
}

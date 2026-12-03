// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aigrammar",
  command: ["aigrammar"],
  category: "ai",
  emoji: "✅",
  desc: "AI Grammar Fixer & Polisher",
  usage: "<sentence>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("✅ *AI GRAMMAR FIXER & POLISHER*", "Correct grammar/spelling mistakes and provide the polished version clearly.", ctx.text, ctx.prefix, ctx.command))
  }
}

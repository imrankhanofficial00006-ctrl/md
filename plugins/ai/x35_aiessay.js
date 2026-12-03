// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aiessay",
  command: ["aiessay"],
  category: "ai",
  emoji: "📝",
  desc: "AI Essay Writer",
  usage: "<topic>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("📝 *AI ESSAY WRITER*", "Write a clear, well-structured short essay on the user's topic.", ctx.text, ctx.prefix, ctx.command))
  }
}

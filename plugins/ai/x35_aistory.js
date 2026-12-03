// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aistory",
  command: ["aistory"],
  category: "ai",
  emoji: "📖",
  desc: "AI Short Story Writer",
  usage: "<idea>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("📖 *AI SHORT STORY WRITER*", "Write an engaging short story in Roman Urdu or English matching the user's language.", ctx.text, ctx.prefix, ctx.command))
  }
}

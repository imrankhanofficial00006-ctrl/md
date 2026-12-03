// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aisummarize",
  command: ["aisummarize"],
  category: "ai",
  emoji: "📋",
  desc: "AI Text Summarizer",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("📋 *AI TEXT SUMMARIZER*", "Summarize the user's text into 4 crisp bullet points.", ctx.text, ctx.prefix, ctx.command))
  }
}

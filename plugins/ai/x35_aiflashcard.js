// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aiflashcard",
  command: ["aiflashcard"],
  category: "ai",
  emoji: "🗂️",
  desc: "AI Study Flashcards Maker",
  usage: "<topic>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("🗂️ *AI STUDY FLASHCARDS MAKER*", "Create 5 crisp Q&A study flashcards for quick exam revision.", ctx.text, ctx.prefix, ctx.command))
  }
}

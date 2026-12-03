// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aipoem",
  command: ["aipoem"],
  category: "ai",
  emoji: "🥀",
  desc: "AI Poetry & Shayari Writer",
  usage: "<topic>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("🥀 *AI POETRY & SHAYARI WRITER*", "Write a heartfelt 4-line poem/shayari on the user's topic.", ctx.text, ctx.prefix, ctx.command))
  }
}

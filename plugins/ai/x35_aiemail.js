// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aiemail",
  command: ["aiemail"],
  category: "ai",
  emoji: "📧",
  desc: "AI Professional Email Writer",
  usage: "<subject/details>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("📧 *AI PROFESSIONAL EMAIL WRITER*", "Write a polished professional email based on the user's request.", ctx.text, ctx.prefix, ctx.command))
  }
}

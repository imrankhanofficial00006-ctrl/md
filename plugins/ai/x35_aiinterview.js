// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aiinterview",
  command: ["aiinterview"],
  category: "ai",
  emoji: "🎤",
  desc: "AI Mock Interview Questions",
  usage: "<job role>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("🎤 *AI MOCK INTERVIEW QUESTIONS*", "Generate 5 realistic interview questions with model answer tips for the role.", ctx.text, ctx.prefix, ctx.command))
  }
}

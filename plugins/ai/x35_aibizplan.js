// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aibizplan",
  command: ["aibizplan"],
  category: "ai",
  emoji: "💼",
  desc: "AI Mini Business Plan Generator",
  usage: "<business idea>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("💼 *AI MINI BUSINESS PLAN GENERATOR*", "Create a practical 5-step mini business plan suitable for Pakistan/online.", ctx.text, ctx.prefix, ctx.command))
  }
}

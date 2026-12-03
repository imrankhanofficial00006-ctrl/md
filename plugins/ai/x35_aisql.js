// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aisql",
  command: ["aisql"],
  category: "ai",
  emoji: "🗄️",
  desc: "AI SQL Query Generator",
  usage: "<requirement>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("🗄️ *AI SQL QUERY GENERATOR*", "Generate a clean, optimized SQL query for the user's requirement.", ctx.text, ctx.prefix, ctx.command))
  }
}

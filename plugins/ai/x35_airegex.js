// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "airegex",
  command: ["airegex"],
  category: "ai",
  emoji: "🔎",
  desc: "AI Regex Generator & Explainer",
  usage: "<pattern need>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("🔎 *AI REGEX GENERATOR & EXPLAINER*", "Provide the exact regex pattern and a short explanation.", ctx.text, ctx.prefix, ctx.command))
  }
}

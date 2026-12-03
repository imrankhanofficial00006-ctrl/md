// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aiexplain",
  command: ["aiexplain"],
  category: "ai",
  emoji: "🧠",
  desc: "AI Simple Concept Explainer (ELI5)",
  usage: "<concept>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("🧠 *AI SIMPLE CONCEPT EXPLAINER (ELI5)*", "Explain the topic in ultra-simple, easy-to-understand Roman Urdu/English with an example.", ctx.text, ctx.prefix, ctx.command))
  }
}

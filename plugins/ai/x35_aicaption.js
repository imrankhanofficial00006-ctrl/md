// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aicaption",
  command: ["aicaption"],
  category: "ai",
  emoji: "📸",
  desc: "AI Social Media Caption Generator",
  usage: "<photo topic>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("📸 *AI SOCIAL MEDIA CAPTION GENERATOR*", "Generate 5 catchy Instagram/WhatsApp captions with relevant emojis.", ctx.text, ctx.prefix, ctx.command))
  }
}

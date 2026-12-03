// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aibio",
  command: ["aibio"],
  category: "ai",
  emoji: "✨",
  desc: "AI Creative Bio Generator",
  usage: "<about you>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("✨ *AI CREATIVE BIO GENERATOR*", "Write 4 stylish short bios for WhatsApp/Instagram.", ctx.text, ctx.prefix, ctx.command))
  }
}

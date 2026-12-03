// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "biolines",
  command: ["biolines"],
  category: "shayari",
  emoji: "✨",
  desc: "Stylish WhatsApp / Insta Bio Lines",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("✨ *STYLISH WHATSAPP / INSTA BIO LINES*", ["👑 Simple living, high thinking | Hustle in silence.", "⚡ Creating my own sunshine | Focused & Fearless.", "🎯 Dreams bigger than excuses | Leveling up daily."], '✦ Abdul MD Shayari Hub'))
  }
}

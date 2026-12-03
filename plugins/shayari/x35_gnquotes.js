// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "gnquotes",
  command: ["gnquotes"],
  category: "shayari",
  emoji: "🌙",
  desc: "Good Night Quotes",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌙 *GOOD NIGHT QUOTES*", ["Din ki saari fikrein chhor kar sukoon se so jayein. Kal ek behtareen din hoga. Good Night! 🌙"], '✦ Abdul MD Shayari Hub'))
  }
}

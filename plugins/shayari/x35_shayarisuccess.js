// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarisuccess",
  command: ["shayarisuccess"],
  category: "shayari",
  emoji: "🏆",
  desc: "Kamyabi Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🏆 *KAMYABI SHAYARI*", ["Mehnat itni khamoshi se karo ke kamyabi shor macha de!", "Manzil unhi ko milti hai jinke sapno mein jaan hoti hai."], '✦ Abdul MD Shayari Hub'))
  }
}

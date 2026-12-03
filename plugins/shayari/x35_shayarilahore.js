// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarilahore",
  command: ["shayarilahore"],
  category: "shayari",
  emoji: "🦁",
  desc: "Lahore Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🦁 *LAHORE SHAYARI*", ["Jinne Lahore nai wekhya, oh jammya hi nai!\nZinda dilan-e-Lahore ki baat hi nirali hai."], '✦ Abdul MD Shayari Hub'))
  }
}

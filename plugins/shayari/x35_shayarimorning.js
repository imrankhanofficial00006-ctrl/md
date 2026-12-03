// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarimorning",
  command: ["shayarimorning"],
  category: "shayari",
  emoji: "🌅",
  desc: "Subah Bakhair Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌅 *SUBAH BAKHAIR SHAYARI*", ["Nayi subah, nayi umeed aur naya josh!\nAllah aap ka aaj ka din kamyabiyon se bhar de. Subah Bakhair!"], '✦ Abdul MD Shayari Hub'))
  }
}

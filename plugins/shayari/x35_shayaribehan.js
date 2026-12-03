// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayaribehan",
  command: ["shayaribehan"],
  category: "shayari",
  emoji: "🌸",
  desc: "Behan Ke Liye Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌸 *BEHAN KE LIYE SHAYARI*", ["Behan ghar ki raunak aur bhai ki sab se pyari dua hoti hai.", "Ladti bhi sab se zyada hai aur fikr bhi sab se zyada karti hai."], '✦ Abdul MD Shayari Hub'))
  }
}

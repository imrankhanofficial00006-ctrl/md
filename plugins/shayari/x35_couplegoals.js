// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "couplegoals",
  command: ["couplegoals"],
  category: "shayari",
  emoji: "💑",
  desc: "Cute Couple Lines",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("💑 *CUTE COUPLE LINES*", ["Ek doosre ki izzat aur chhoti chhoti khushiyan hi asli couple goals hain."], '✦ Abdul MD Shayari Hub'))
  }
}

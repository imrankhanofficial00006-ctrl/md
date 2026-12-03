// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarihustle",
  command: ["shayarihustle"],
  category: "shayari",
  emoji: "💼",
  desc: "Hustle & Grind Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("💼 *HUSTLE & GRIND SHAYARI*", ["Aaj ka pasina kal ki kamyabi ki keemat hai.\nRukna mana hai, bas aage barhte raho!"], '✦ Abdul MD Shayari Hub'))
  }
}

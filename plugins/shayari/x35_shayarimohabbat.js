// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarimohabbat",
  command: ["shayarimohabbat"],
  category: "shayari",
  emoji: "🌹",
  desc: "Mohabbat Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌹 *MOHABBAT SHAYARI*", ["Mohabbat mein sab se khoobsurat cheez izzat aur bharosa hai.", "Jise sachi mohabbat mil jaye wo duniya ka sab se ameer insan hai."], '✦ Abdul MD Shayari Hub'))
  }
}

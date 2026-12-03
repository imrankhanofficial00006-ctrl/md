// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "sagharpoetry",
  command: ["sagharpoetry"],
  category: "shayari",
  emoji: "🌙",
  desc: "Saghar Siddiqui Poetry",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌙 *SAGHAR SIDDIQUI POETRY*", ["Jis ehd mein lut jaye faqeeron ki kamai,\nUs daur ke sultan se kuch bhool hui hai."], '✦ Abdul MD Shayari Hub'))
  }
}

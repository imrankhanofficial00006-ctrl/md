// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayaribday",
  command: ["shayaribday"],
  category: "shayari",
  emoji: "🎂",
  desc: "Birthday Wishes Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🎂 *BIRTHDAY WISHES SHAYARI*", ["Salgirah Mubarak! Allah aap ko lambi umar, sehat aur be-shumar khushiyan ata farmaye! 🎉"], '✦ Abdul MD Shayari Hub'))
  }
}

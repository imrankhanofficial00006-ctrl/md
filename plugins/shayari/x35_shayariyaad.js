// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayariyaad",
  command: ["shayariyaad"],
  category: "shayari",
  emoji: "💭",
  desc: "Yaad Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("💭 *YAAD SHAYARI*", ["Teri yaad aise aati hai jaise shaam ki hawa,\nChhoo kar guzar jati hai aur dil bhar aata hai.", "Bhoolna chahein bhi to kaise bhoolayein,\nHar mod par teri baatein yaad aati hain."], '✦ Abdul MD Shayari Hub'))
  }
}

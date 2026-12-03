// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rumipoetry",
  command: ["rumipoetry"],
  category: "shayari",
  emoji: "✨",
  desc: "Maulana Rumi Quotes",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("✨ *MAULANA RUMI QUOTES*", ["Jis cheez ki tum talash kar rahe ho, wo bhi tumhein talash kar rahi hai.", "Zakhm wo jagah hai jahan se roshni tumhare andar dakhil hoti hai."], '✦ Abdul MD Shayari Hub'))
  }
}

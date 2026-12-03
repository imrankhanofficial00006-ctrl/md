// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayariishq",
  command: ["shayariishq"],
  category: "shayari",
  emoji: "❤️‍🔥",
  desc: "Gehra Ishq Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("❤️‍🔥 *GEHRA ISHQ SHAYARI*", ["Ishq wo aag hai jo lagaye na lage aur bujhaye na bujhe.", "Sacha ishq shakl nahi, rooh dekh kar hota hai."], '✦ Abdul MD Shayari Hub'))
  }
}

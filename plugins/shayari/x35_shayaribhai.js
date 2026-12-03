// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayaribhai",
  command: ["shayaribhai"],
  category: "shayari",
  emoji: "💪",
  desc: "Bhai Ke Liye Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("💪 *BHAI KE LIYE SHAYARI*", ["Bhai wo taaqat hai jo har mushkil mein,\nDhal ban kar aage khara ho jata hai.", "Bhai ka pyar lafzon mein nahi, uski fikr mein nazar aata hai."], '✦ Abdul MD Shayari Hub'))
  }
}

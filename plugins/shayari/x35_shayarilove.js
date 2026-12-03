// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarilove",
  command: ["shayarilove"],
  category: "shayari",
  emoji: "❤️",
  desc: "Roman Urdu Love Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("❤️ *ROMAN URDU LOVE SHAYARI*", ["Tumhari muskurahat hi meri subah ka ujala hai,\nDil ke har kone mein bas tumhara hi hawala hai.", "Mohabbat lafzon ki mohtaj nahi hoti,\nJo dil se ho wo kabhi aam nahi hoti.", "Tum saath ho to har manzil aasan lagti hai,\nTumhare bina ye poori duniya veeran lagti hai."], '✦ Abdul MD Shayari Hub'))
  }
}

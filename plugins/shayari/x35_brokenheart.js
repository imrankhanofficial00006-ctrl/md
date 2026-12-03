// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "brokenheart",
  command: ["brokenheart"],
  category: "shayari",
  emoji: "💔",
  desc: "Broken Heart Lines",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("💔 *BROKEN HEART LINES*", ["Dil tootne ki awaz nahi hoti, magar goonj zindagi bhar rehti hai."], '✦ Abdul MD Shayari Hub'))
  }
}

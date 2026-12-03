// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayariintezaar",
  command: ["shayariintezaar"],
  category: "shayari",
  emoji: "⏳",
  desc: "Intezaar Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("⏳ *INTEZAAR SHAYARI*", ["Intezaar ka maza bhi ajeeb hai,\nPata hota hai nahi aayenge phir bhi nazar darwaze par rehti hai."], '✦ Abdul MD Shayari Hub'))
  }
}

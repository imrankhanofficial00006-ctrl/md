// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayaribaloch",
  command: ["shayaribaloch"],
  category: "shayari",
  emoji: "⛰️",
  desc: "Balochistan Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("⛰️ *BALOCHISTAN SHAYARI*", ["Ghairat, wafa aur pahadon jaisa buland hausla — Balochistan zindabad!"], '✦ Abdul MD Shayari Hub'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayaridard",
  command: ["shayaridard"],
  category: "shayari",
  emoji: "🩹",
  desc: "Dard-e-Dil Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🩹 *DARD-E-DIL SHAYARI*", ["Muskura kar har dard chhupa lena,\nAb yahi hamari aadat ban gayi hai."], '✦ Abdul MD Shayari Hub'))
  }
}

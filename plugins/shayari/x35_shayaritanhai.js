// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayaritanhai",
  command: ["shayaritanhai"],
  category: "shayari",
  emoji: "🌌",
  desc: "Tanhai Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌌 *TANHAI SHAYARI*", ["Bheed mein akela rehna hi sab se bari tanhai hai.", "Tanhai insan ko khud se milwa deti hai."], '✦ Abdul MD Shayari Hub'))
  }
}

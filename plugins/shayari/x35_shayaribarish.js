// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayaribarish",
  command: ["shayaribarish"],
  category: "shayari",
  emoji: "🌧️",
  desc: "Barish Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌧️ *BARISH SHAYARI*", ["Barish ki boondein jab zameen par girti hain,\nDil mein purani yaadein phir se taza ho jati hain.", "Ek garam chai ka cup aur barish ka mausam,\nBas itni si khwahish hai is dil ki."], '✦ Abdul MD Shayari Hub'))
  }
}

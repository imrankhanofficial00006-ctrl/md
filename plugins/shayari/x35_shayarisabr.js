// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarisabr",
  command: ["shayarisabr"],
  category: "shayari",
  emoji: "🕊️",
  desc: "Sabr & Sukoon Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🕊️ *SABR & SUKOON SHAYARI*", ["Sabr ka phal der se sahi magar sab se behtareen milta hai.", "Jab insan sab kuch Allah par chhor deta hai, tab asli sukoon milta hai."], '✦ Abdul MD Shayari Hub'))
  }
}

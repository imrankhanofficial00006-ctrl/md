// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayaripeshawar",
  command: ["shayaripeshawar"],
  category: "shayari",
  emoji: "🍵",
  desc: "Peshawar Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🍵 *PESHAWAR SHAYARI*", ["Mehman-nawazi, qehwa aur muhabbat — Peshawar ke logon ka dil sab se bara hai."], '✦ Abdul MD Shayari Hub'))
  }
}

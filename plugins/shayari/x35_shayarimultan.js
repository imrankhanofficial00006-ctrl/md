// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarimultan",
  command: ["shayarimultan"],
  category: "shayari",
  emoji: "🕌",
  desc: "Multan Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🕌 *MULTAN SHAYARI*", ["Auliya ka shehar Multan — mitti ki khushboo aur meethi zuban iski shaan hai."], '✦ Abdul MD Shayari Hub'))
  }
}

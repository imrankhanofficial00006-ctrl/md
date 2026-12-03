// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayaripashtun",
  command: ["shayaripashtun"],
  category: "shayari",
  emoji: "🦅",
  desc: "Pashtun Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🦅 *PASHTUN SHAYARI*", ["Zuban ke pakke aur dil ke darya — Pashtun riwayat ki shaan alag hai."], '✦ Abdul MD Shayari Hub'))
  }
}

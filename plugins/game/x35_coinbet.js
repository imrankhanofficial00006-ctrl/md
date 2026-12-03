// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "coinbet",
  command: ["coinbet"],
  category: "game",
  emoji: "🪙",
  desc: "Quick Coin Toss Challenge",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🪙 *QUICK COIN TOSS CHALLENGE*", ["Sikka uchala gaya... Result: *HEADS 🟡*!", "Sikka uchala gaya... Result: *TAILS ⚪*!"]))
  }
}

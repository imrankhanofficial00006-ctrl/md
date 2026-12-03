// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "higherlowerur",
  command: ["higherlowerur"],
  category: "game",
  emoji: "🃏",
  desc: "Higher or Lower Card Game",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🃏 *HIGHER OR LOWER CARD GAME*", ["Card nikla: *7 ♠️* — Agla card Higher hoga ya Lower? (Dobara chalayein!)"]))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "luckynumberur",
  command: ["luckynumberur"],
  category: "fun",
  emoji: "🔢",
  desc: "Aaj ka Lucky Number",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🔢 *AAJ KA LUCKY NUMBER*", ["Aaj ka Lucky Number: *7* 🍀", "Aaj ka Lucky Number: *14* ✨", "Aaj ka Lucky Number: *23* 💎", "Aaj ka Lucky Number: *9* 🌟"]))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "luckycolor",
  command: ["luckycolor"],
  category: "fun",
  emoji: "🎨",
  desc: "Aaj ka Lucky Color",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🎨 *AAJ KA LUCKY COLOR*", ["Emerald Green 💚", "Royal Blue 💙", "Golden Yellow 💛", "Midnight Black 🖤", "Crimson Red ❤️"]))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "spiritanimal",
  command: ["spiritanimal"],
  category: "fun",
  emoji: "🐾",
  desc: "Your Spirit Animal",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🐾 *YOUR SPIRIT ANIMAL*", ["🦁 Lion — Fearless Leader", "🐺 Wolf — Loyal & Smart", "🦅 Eagle — Sharp Vision", "🐬 Dolphin — Playful & Wise"]))
  }
}

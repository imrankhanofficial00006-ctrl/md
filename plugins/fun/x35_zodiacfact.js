// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "zodiacfact",
  command: ["zodiacfact"],
  category: "fun",
  emoji: "♈",
  desc: "Random Zodiac Trait",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("♈ *RANDOM ZODIAC TRAIT*", ["Aries: Bold & energetic | Leo: Natural leader | Scorpio: Deep & loyal | Libra: Balanced & charming"]))
  }
}

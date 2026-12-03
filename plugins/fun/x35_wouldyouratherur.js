// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "wouldyouratherur",
  command: ["wouldyouratherur"],
  category: "fun",
  emoji: "⚖️",
  desc: "Would You Rather Sawal",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("⚖️ *WOULD YOU RATHER SAWAL*", ["Hamesha free travel ya hamesha free 5-star food?", "Future dekhna ya Past badalna?", "Duniya ki saari zubanein bolna ya har animal se baat karna?"]))
  }
}

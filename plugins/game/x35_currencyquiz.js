// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "currencyquiz",
  command: ["currencyquiz"],
  category: "game",
  emoji: "💱",
  desc: "World Currencies Quiz",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("💱 *WORLD CURRENCIES QUIZ*", ["Japan ki currency? → ||Yen (JPY)||", "Saudi Arabia ki currency? → ||Riyal (SAR)||", "UK ki currency? → ||Pound Sterling (GBP)||"]))
  }
}

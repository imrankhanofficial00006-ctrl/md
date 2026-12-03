// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "fortunecookieur",
  command: ["fortunecookieur"],
  category: "fun",
  emoji: "🥠",
  desc: "Fortune Cookie Message",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🥠 *FORTUNE COOKIE MESSAGE*", ["Jaldi hi ek khushkhabri aap ka darwaza khatkhatane wali hai! ✨", "Aap ki khamosh mehnat jald rang layegi! 🏆"]))
  }
}

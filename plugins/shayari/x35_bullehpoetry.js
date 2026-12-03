// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "bullehpoetry",
  command: ["bullehpoetry"],
  category: "shayari",
  emoji: "🎶",
  desc: "Baba Bulleh Shah Kalaam",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🎶 *BABA BULLEH SHAH KALAAM*", ["Parh parh ilm hazar kitaban, kadi apne aap nu parhya nahi,\nJaa jaa warhda mandir masiti, kadi man apne wich warhya nahi."], '✦ Abdul MD Shayari Hub'))
  }
}

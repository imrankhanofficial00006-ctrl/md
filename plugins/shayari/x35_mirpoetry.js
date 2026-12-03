// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "mirpoetry",
  command: ["mirpoetry"],
  category: "shayari",
  emoji: "📖",
  desc: "Mir Taqi Mir Poetry",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("📖 *MIR TAQI MIR POETRY*", ["Patta patta boota boota haal hamara jaane hai,\nJaane na jaane gul hi na jaane baagh to saara jaane hai."], '✦ Abdul MD Shayari Hub'))
  }
}

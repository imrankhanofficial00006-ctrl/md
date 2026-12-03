// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayaribreakup",
  command: ["shayaribreakup"],
  category: "shayari",
  emoji: "💔",
  desc: "Breakup Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("💔 *BREAKUP SHAYARI*", ["Ab laut kar aane ki zehmat mat karna,\nHum ne akele jeena seekh liya hai.", "Kuch rishte toot kar hi sikhate hain ke apni qadar kaise karni hai."], '✦ Abdul MD Shayari Hub'))
  }
}

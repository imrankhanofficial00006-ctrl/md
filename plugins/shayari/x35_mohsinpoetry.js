// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "mohsinpoetry",
  command: ["mohsinpoetry"],
  category: "shayari",
  emoji: "🕯️",
  desc: "Mohsin Naqvi Poetry",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🕯️ *MOHSIN NAQVI POETRY*", ["Ye dil ye pagal dil mera kyun bujh gaya aawargi,\nIs dasht mein ik shehar tha wo kya hua aawargi."], '✦ Abdul MD Shayari Hub'))
  }
}

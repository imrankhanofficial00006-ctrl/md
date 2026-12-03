// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "ghalibpoetry",
  command: ["ghalibpoetry"],
  category: "shayari",
  emoji: "📜",
  desc: "Mirza Ghalib Poetry",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("📜 *MIRZA GHALIB POETRY*", ["Hazaaron khwahishein aisi ke har khwahish pe dam nikle,\nBohat nikle mere armaan lekin phir bhi kam nikle.", "Dil-e-nadan tujhe hua kya hai,\nAakhir is dard ki dawa kya hai."], '✦ Abdul MD Shayari Hub'))
  }
}

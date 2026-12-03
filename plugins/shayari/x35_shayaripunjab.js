// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayaripunjab",
  command: ["shayaripunjab"],
  category: "shayari",
  emoji: "🌾",
  desc: "Punjab Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌾 *PUNJAB SHAYARI*", ["Panj daryawan di dharti, khule dil te sachi yaari — yahi Punjab ki pehchan hai!"], '✦ Abdul MD Shayari Hub'))
  }
}

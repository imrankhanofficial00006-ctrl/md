// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarikarachi",
  command: ["shayarikarachi"],
  category: "shayari",
  emoji: "🌊",
  desc: "Karachi Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌊 *KARACHI SHAYARI*", ["Roshniyon ka shehar Karachi — jo sab ko gale laga leta hai,\nSamandar ki hawa aur raat ki chai iski pehchan hai."], '✦ Abdul MD Shayari Hub'))
  }
}

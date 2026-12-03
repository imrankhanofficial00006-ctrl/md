// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarijummah",
  command: ["shayarijummah"],
  category: "shayari",
  emoji: "🕌",
  desc: "Jummah Mubarak Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🕌 *JUMMAH MUBARAK SHAYARI*", ["Jummah Mubarak! Allah aap ki har jaiz dua qabool farmaye aur ghar mein barkat de. Ameen!"], '✦ Abdul MD Shayari Hub'))
  }
}

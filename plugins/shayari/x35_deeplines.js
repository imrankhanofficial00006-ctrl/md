// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "deeplines",
  command: ["deeplines"],
  category: "shayari",
  emoji: "🌌",
  desc: "Deep Reality Lines",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌌 *DEEP REALITY LINES*", ["Sab se zyada dard wo log dete hain jinke liye hum sab se zyada dua karte hain.", "Waqt ne bataya ke har muskurata chehra khush nahi hota."], '✦ Abdul MD Shayari Hub'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarisindh",
  command: ["shayarisindh"],
  category: "shayari",
  emoji: "🧣",
  desc: "Sindh Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🧣 *SINDH SHAYARI*", ["Ajrak aur Sindhi topi — muhabbat, aman aur mehmaan-nawazi ki alamat."], '✦ Abdul MD Shayari Hub'))
  }
}

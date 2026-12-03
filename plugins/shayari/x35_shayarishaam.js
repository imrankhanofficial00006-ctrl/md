// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarishaam",
  command: ["shayarishaam"],
  category: "shayari",
  emoji: "🌇",
  desc: "Shaam Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌇 *SHAAM SHAYARI*", ["Dhalti hui shaam aur thandi hawa,\nDil ko ek ajeeb sa sukoon de jati hai."], '✦ Abdul MD Shayari Hub'))
  }
}

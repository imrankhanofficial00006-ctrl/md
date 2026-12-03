// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarinaseeb",
  command: ["shayarinaseeb"],
  category: "shayari",
  emoji: "✨",
  desc: "Naseeb / Taqdeer Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("✨ *NASEEB / TAQDEER SHAYARI*", ["Jo naseeb mein likha hai wo chal kar khud aayega,\nAur jo nahi likha wo aakar bhi chala jayega."], '✦ Abdul MD Shayari Hub'))
  }
}

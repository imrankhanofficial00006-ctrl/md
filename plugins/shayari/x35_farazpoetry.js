// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "farazpoetry",
  command: ["farazpoetry"],
  category: "shayari",
  emoji: "🌹",
  desc: "Ahmad Faraz Poetry",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌹 *AHMAD FARAZ POETRY*", ["Suna hai log use aankh bhar ke dekhte hain,\nSo uske shehar mein kuch din thehar ke dekhte hain.", "Ranjish hi sahi dil hi dukhane ke liye aa,\nAa phir se mujhe chhor ke jaane ke liye aa."], '✦ Abdul MD Shayari Hub'))
  }
}

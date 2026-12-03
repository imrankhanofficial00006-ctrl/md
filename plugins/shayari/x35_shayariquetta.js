// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayariquetta",
  command: ["shayariquetta"],
  category: "shayari",
  emoji: "❄️",
  desc: "Quetta Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("❄️ *QUETTA SHAYARI*", ["Sard hawayein, pahad aur garam chai — Quetta ki shaamein lajawab hain."], '✦ Abdul MD Shayari Hub'))
  }
}

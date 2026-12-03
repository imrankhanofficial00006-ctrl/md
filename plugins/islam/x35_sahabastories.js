// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "sahabastories",
  command: ["sahabastories"],
  category: "islam",
  emoji: "⭐",
  desc: "Khulafa-e-Rashideen",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("⭐ *KHULAFA-E-RASHIDEEN*", ["1. Hazrat Abu Bakr Siddiq (RA) | 2. Hazrat Umar Farooq (RA)", "3. Hazrat Usman Ghani (RA) | 4. Hazrat Ali Al-Murtaza (RA)"], '🕌 Abdul MD Islami Hub'))
  }
}

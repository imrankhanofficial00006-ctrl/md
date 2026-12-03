// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "faizpoetry",
  command: ["faizpoetry"],
  category: "shayari",
  emoji: "🖋️",
  desc: "Faiz Ahmad Faiz Poetry",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🖋️ *FAIZ AHMAD FAIZ POETRY*", ["Aur bhi dukh hain zamane mein mohabbat ke siwa,\nRahatein aur bhi hain wasl ki rahat ke siwa.", "Gulon mein rang bhare baad-e-naubahar chale,\nChale bhi aao ke gulshan ka karobar chale."], '✦ Abdul MD Shayari Hub'))
  }
}

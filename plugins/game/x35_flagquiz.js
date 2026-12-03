// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "flagquiz",
  command: ["flagquiz"],
  category: "game",
  emoji: "🏳️",
  desc: "Guess Country by Flag",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🏳️ *GUESS COUNTRY BY FLAG*", ["🇵🇰 → ||Pakistan||", "🇹🇷 → ||Turkey||", "🇯🇵 → ||Japan||", "🇸🇦 → ||Saudi Arabia||"]))
  }
}

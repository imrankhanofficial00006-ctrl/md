// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "capitalquiz",
  command: ["capitalquiz"],
  category: "game",
  emoji: "🗺️",
  desc: "World Capitals Quiz",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🗺️ *WORLD CAPITALS QUIZ*", ["Turkey ka capital? → ||Ankara||", "Australia ka capital? → ||Canberra||", "Canada ka capital? → ||Ottawa||"]))
  }
}

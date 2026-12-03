// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "planetquiz",
  command: ["planetquiz"],
  category: "game",
  emoji: "🪐",
  desc: "Solar System Quiz",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🪐 *SOLAR SYSTEM QUIZ*", ["Red Planet kisay kehte hain? → ||Mars||", "Sab se bara planet? → ||Jupiter||"]))
  }
}

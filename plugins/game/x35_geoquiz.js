// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "geoquiz",
  command: ["geoquiz"],
  category: "game",
  emoji: "🌍",
  desc: "Geography Quiz",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌍 *GEOGRAPHY QUIZ*", ["Sawal: Duniya ki sab se oonchi choti kaunsi hai?\nJawab: ||Mount Everest (K2 2nd hai Pakistan mein)||", "Sawal: Sab se lamba darya kaunsa hai?\nJawab: ||Nile / Amazon||"]))
  }
}

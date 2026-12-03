// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "triviaquiz",
  command: ["triviaquiz"],
  category: "game",
  emoji: "🧠",
  desc: "General Knowledge Quiz",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🧠 *GENERAL KNOWLEDGE QUIZ*", ["Sawal: Duniya ka sab se bara samandar kaunsa hai?\nJawab: ||Pacific Ocean||", "Sawal: Kis mulk ko Land of Rising Sun kaha jata hai?\nJawab: ||Japan||"]))
  }
}

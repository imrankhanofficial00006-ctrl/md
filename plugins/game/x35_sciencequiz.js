// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "sciencequiz",
  command: ["sciencequiz"],
  category: "game",
  emoji: "🔬",
  desc: "Science Quiz",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🔬 *SCIENCE QUIZ*", ["Sawal: Pani ka chemical formula kya hai?\nJawab: ||H2O||", "Sawal: Insani jism ki sab se bari haddi kaunsi hai?\nJawab: ||Femur (Thigh bone)||"]))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "moviequiz",
  command: ["moviequiz"],
  category: "game",
  emoji: "🎬",
  desc: "Movies Trivia Quiz",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🎬 *MOVIES TRIVIA QUIZ*", ["Sawal: Titanic movie kis saal release hui?\nJawab: ||1997||", "Sawal: Iron Man ka asli naam kya tha?\nJawab: ||Tony Stark||"]))
  }
}

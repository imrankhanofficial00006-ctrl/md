// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "animequiz",
  command: ["animequiz"],
  category: "game",
  emoji: "🌸",
  desc: "Anime Trivia Quiz",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌸 *ANIME TRIVIA QUIZ*", ["Sawal: Naruto ka favorite khana kya hai?\nJawab: ||Ichiraku Ramen||", "Sawal: One Piece ke main character ka naam?\nJawab: ||Monkey D. Luffy||"]))
  }
}

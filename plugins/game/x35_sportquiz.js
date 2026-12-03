// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "sportquiz",
  command: ["sportquiz"],
  category: "game",
  emoji: "⚽",
  desc: "Sports Trivia Quiz",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("⚽ *SPORTS TRIVIA QUIZ*", ["Sawal: Football team mein kitne players hote hain?\nJawab: ||11 players||", "Sawal: Olympic games har kitne saal baad hote hain?\nJawab: ||4 saal||"]))
  }
}

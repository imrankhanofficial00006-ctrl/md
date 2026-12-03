// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "techquiz",
  command: ["techquiz"],
  category: "game",
  emoji: "💻",
  desc: "Tech Trivia Quiz",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("💻 *TECH TRIVIA QUIZ*", ["Sawal: HTTP ka full form kya hai?\nJawab: ||HyperText Transfer Protocol||", "Sawal: Linux kernel kis ne banaya?\nJawab: ||Linus Torvalds||"]))
  }
}

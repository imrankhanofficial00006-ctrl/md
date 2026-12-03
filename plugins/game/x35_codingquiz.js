// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "codingquiz",
  command: ["codingquiz"],
  category: "game",
  emoji: "👨‍💻",
  desc: "Coding Quiz",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("👨‍💻 *CODING QUIZ*", ["Sawal: JavaScript mein `typeof null` kya return karta hai?\nJawab: ||'object'||", "Sawal: Binary search ki time complexity kya hai?\nJawab: ||O(log n)||"]))
  }
}

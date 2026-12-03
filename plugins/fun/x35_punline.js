// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "punline",
  command: ["punline"],
  category: "fun",
  emoji: "😆",
  desc: "Clever Word Puns",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("😆 *CLEVER WORD PUNS*", ["I used to hate facial hair, then it grew on me! 😄", "Math book sad kyun thi? Kyunke uske paas bohat saari problems theen! 📐"]))
  }
}

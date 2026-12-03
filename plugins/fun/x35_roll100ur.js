// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "roll100ur",
  command: ["roll100ur"],
  category: "fun",
  emoji: "🎲",
  desc: "1–100 Percentage Dice Roll",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runFun("roll100", ctx.args, ctx.text, ctx.sender))
  }
}

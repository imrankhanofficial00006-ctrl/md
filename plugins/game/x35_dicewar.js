// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "dicewar",
  command: ["dicewar"],
  category: "game",
  emoji: "🎲",
  desc: "Bot ke khilaf Dice War khelein",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runFun("dicewar", ctx.args, ctx.text, ctx.sender))
  }
}

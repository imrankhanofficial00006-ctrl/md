// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "roll20ur",
  command: ["roll20ur"],
  category: "fun",
  emoji: "🎲",
  desc: "20-Sided RPG Dice Roll Karein",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runFun("roll20", ctx.args, ctx.text, ctx.sender))
  }
}

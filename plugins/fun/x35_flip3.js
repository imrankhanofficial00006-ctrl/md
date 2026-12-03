// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "flip3",
  command: ["flip3"],
  category: "fun",
  emoji: "🪙",
  desc: "3 Coins Ek Sath Flip Karein",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runFun("flip3", ctx.args, ctx.text, ctx.sender))
  }
}

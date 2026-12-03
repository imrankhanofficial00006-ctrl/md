// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "wordscrambleur",
  command: ["wordscrambleur"],
  category: "game",
  emoji: "🔤",
  desc: "Scrambled Word Guess Game",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runFun("scramble", ctx.args, ctx.text, ctx.sender))
  }
}

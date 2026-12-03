// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shipnames",
  command: ["shipnames"],
  category: "fun",
  emoji: "💞",
  desc: "Do naamon ka Cute Couple Ship Name",
  usage: "<name1> <name2>",
  run: async (ctx) => {
    return ctx.reply(P.runFun("ship", ctx.args, ctx.text, ctx.sender))
  }
}

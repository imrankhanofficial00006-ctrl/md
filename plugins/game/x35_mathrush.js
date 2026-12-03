// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "mathrush",
  command: ["mathrush"],
  category: "game",
  emoji: "⚡",
  desc: "Fast Mental Math Challenge",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runFun("mathrush", ctx.args, ctx.text, ctx.sender))
  }
}

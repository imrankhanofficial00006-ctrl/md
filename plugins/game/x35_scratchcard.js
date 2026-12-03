// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "scratchcard",
  command: ["scratchcard"],
  category: "game",
  emoji: "🎫",
  desc: "Virtual Scratch Card Kholen",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runFun("scratch", ctx.args, ctx.text, ctx.sender))
  }
}

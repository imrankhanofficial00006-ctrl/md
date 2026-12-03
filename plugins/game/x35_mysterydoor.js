// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "mysterydoor",
  command: ["mysterydoor"],
  category: "game",
  emoji: "🚪",
  desc: "Door 1, 2 ya 3 chunein",
  usage: "[1|2|3]",
  run: async (ctx) => {
    return ctx.reply(P.runFun("door", ctx.args, ctx.text, ctx.sender))
  }
}

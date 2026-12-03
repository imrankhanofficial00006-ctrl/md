// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "treasurebox",
  command: ["treasurebox"],
  category: "game",
  emoji: "🧰",
  desc: "Mystery Treasure Box Kholen",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runFun("treasure", ctx.args, ctx.text, ctx.sender))
  }
}

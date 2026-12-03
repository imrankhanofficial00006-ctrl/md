// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "slotspin",
  command: ["slotspin"],
  category: "game",
  emoji: "🎰",
  desc: "Instant 3-Reel Slot Spin",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runFun("slot", ctx.args, ctx.text, ctx.sender))
  }
}

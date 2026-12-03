// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "richmeter",
  command: ["richmeter"],
  category: "fun",
  emoji: "💸",
  desc: "Future Billionaire Luck Meter",
  usage: "[naam]",
  run: async (ctx) => {
    const a = Object.assign([], ctx.args, { __label: "Billionaire" }); return ctx.reply(P.runFun('meter', a, ctx.text, ctx.sender))
  }
}

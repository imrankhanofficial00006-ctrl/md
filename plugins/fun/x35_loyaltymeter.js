// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "loyaltymeter",
  command: ["loyaltymeter"],
  category: "fun",
  emoji: "🤝",
  desc: "Friendship Loyalty Meter",
  usage: "[naam]",
  run: async (ctx) => {
    const a = Object.assign([], ctx.args, { __label: "Loyalty" }); return ctx.reply(P.runFun('meter', a, ctx.text, ctx.sender))
  }
}

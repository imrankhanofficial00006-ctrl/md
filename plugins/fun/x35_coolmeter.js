// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "coolmeter",
  command: ["coolmeter"],
  category: "fun",
  emoji: "🕶️",
  desc: "Coolness Percentage Meter",
  usage: "[naam]",
  run: async (ctx) => {
    const a = Object.assign([], ctx.args, { __label: "Coolness" }); return ctx.reply(P.runFun('meter', a, ctx.text, ctx.sender))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "luckmeterur",
  command: ["luckmeterur"],
  category: "fun",
  emoji: "🍀",
  desc: "Aaj ka Luck Meter",
  usage: "[naam]",
  run: async (ctx) => {
    const a = Object.assign([], ctx.args, { __label: "Luck" }); return ctx.reply(P.runFun('meter', a, ctx.text, ctx.sender))
  }
}

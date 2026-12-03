// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "iqmeter",
  command: ["iqmeter"],
  category: "fun",
  emoji: "🧠",
  desc: "Fun IQ Level Meter",
  usage: "[naam]",
  run: async (ctx) => {
    const a = Object.assign([], ctx.args, { __label: "IQ" }); return ctx.reply(P.runFun('meter', a, ctx.text, ctx.sender))
  }
}

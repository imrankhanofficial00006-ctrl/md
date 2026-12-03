// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "crushmeter",
  command: ["crushmeter"],
  category: "fun",
  emoji: "😍",
  desc: "Crush Compatibility Meter",
  usage: "[naam]",
  run: async (ctx) => {
    const a = Object.assign([], ctx.args, { __label: "Crush" }); return ctx.reply(P.runFun('meter', a, ctx.text, ctx.sender))
  }
}

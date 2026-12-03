// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "vibecheck",
  command: ["vibecheck"],
  category: "fun",
  emoji: "✨",
  desc: "Aap ka Vibe Check Score",
  usage: "[naam]",
  run: async (ctx) => {
    const a = Object.assign([], ctx.args, { __label: "Vibe" }); return ctx.reply(P.runFun('meter', a, ctx.text, ctx.sender))
  }
}

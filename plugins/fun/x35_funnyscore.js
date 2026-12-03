// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "funnyscore",
  command: ["funnyscore"],
  category: "fun",
  emoji: "😂",
  desc: "Sense of Humor Meter",
  usage: "[naam]",
  run: async (ctx) => {
    const a = Object.assign([], ctx.args, { __label: "Humor" }); return ctx.reply(P.runFun('meter', a, ctx.text, ctx.sender))
  }
}

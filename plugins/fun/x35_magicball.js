// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "magicball",
  command: ["magicball"],
  category: "fun",
  emoji: "🎱",
  desc: "Magic 8-Ball se apna sawal poochein",
  usage: "<sawal>",
  run: async (ctx) => {
    return ctx.reply(P.runFun("magicball", ctx.args, ctx.text, ctx.sender))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "lovepercent",
  command: ["lovepercent"],
  category: "fun",
  emoji: "💘",
  desc: "Do naamon ka Love Percentage check karein",
  usage: "<name1> + <name2>",
  run: async (ctx) => {
    return ctx.reply(P.runFun("love", ctx.args, ctx.text, ctx.sender))
  }
}

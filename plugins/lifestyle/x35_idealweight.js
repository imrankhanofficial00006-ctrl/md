// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "idealweight",
  command: ["idealweight"],
  category: "lifestyle",
  emoji: "⚖️",
  desc: "Ideal Body Weight Calculator",
  usage: "<height_cm> <m|f>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("idealweight", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

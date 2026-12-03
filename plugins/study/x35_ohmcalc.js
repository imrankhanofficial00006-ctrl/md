// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "ohmcalc",
  command: ["ohmcalc"],
  category: "study",
  emoji: "⚡",
  desc: "Ohm Law Calculator (V, R -> I & P)",
  usage: "<V> <R>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("ohm", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

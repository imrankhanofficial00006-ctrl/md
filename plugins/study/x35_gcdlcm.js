// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "gcdlcm",
  command: ["gcdlcm"],
  category: "study",
  emoji: "➗",
  desc: "GCD (HCF) & LCM Calculator",
  usage: "<a> <b>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("gcdlcm", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

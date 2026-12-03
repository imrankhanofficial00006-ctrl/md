// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "speedcalcur",
  command: ["speedcalcur"],
  category: "study",
  emoji: "🚗",
  desc: "Speed Calculator (Distance, Time)",
  usage: "<km> <hr>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("speed", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "pressurecalc",
  command: ["pressurecalc"],
  category: "study",
  emoji: "🌡️",
  desc: "Pressure Calculator (Force / Area)",
  usage: "<force> <area>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("pressure", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

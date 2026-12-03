// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "tempconv",
  command: ["tempconv"],
  category: "study",
  emoji: "🌡️",
  desc: "Celsius / Fahrenheit / Kelvin Converter",
  usage: "<val> <c|f|k>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("temp", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

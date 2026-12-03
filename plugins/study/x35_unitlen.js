// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "unitlen",
  command: ["unitlen"],
  category: "study",
  emoji: "📏",
  desc: "Length Unit Converter (m/km/ft/in/mi)",
  usage: "<val> <unit>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("unitlen", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

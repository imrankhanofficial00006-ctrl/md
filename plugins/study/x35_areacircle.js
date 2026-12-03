// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "areacircle",
  command: ["areacircle"],
  category: "study",
  emoji: "⭕",
  desc: "Circle Area & Circumference Calculator",
  usage: "<radius>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("areacircle", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

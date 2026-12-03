// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "arearect",
  command: ["arearect"],
  category: "study",
  emoji: "📐",
  desc: "Rectangle Area & Perimeter Calculator",
  usage: "<len> <wid>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("arearect", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "areatriangle",
  command: ["areatriangle"],
  category: "study",
  emoji: "🔺",
  desc: "Triangle Area Calculator",
  usage: "<base> <height>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("areatriangle", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

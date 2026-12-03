// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "volcyl",
  command: ["volcyl"],
  category: "study",
  emoji: "🥫",
  desc: "Cylinder Volume & Surface Area",
  usage: "<r> <h>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("volcyl", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

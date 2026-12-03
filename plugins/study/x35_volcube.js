// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "volcube",
  command: ["volcube"],
  category: "study",
  emoji: "🧊",
  desc: "Cube Volume & Surface Area",
  usage: "<side>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("volcube", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "powercalcur",
  command: ["powercalcur"],
  category: "study",
  emoji: "🔋",
  desc: "Power Calculator (P = W / t)",
  usage: "<work> <sec>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("power", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

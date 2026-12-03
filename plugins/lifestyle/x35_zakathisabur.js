// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "zakathisabur",
  command: ["zakathisabur"],
  category: "lifestyle",
  emoji: "🕌",
  desc: "Zakat 2.5% Calculator (PKR)",
  usage: "<savings_pkr>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("zakat", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "volsphere",
  command: ["volsphere"],
  category: "study",
  emoji: "🌐",
  desc: "Sphere Volume & Surface Area",
  usage: "<radius>",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("volsphere", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

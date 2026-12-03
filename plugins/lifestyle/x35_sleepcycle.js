// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "sleepcycle",
  command: ["sleepcycle"],
  category: "lifestyle",
  emoji: "😴",
  desc: "Optimal Sleep Cycle Bedtime Planner",
  usage: "[wake_HH:MM]",
  run: async (ctx) => {
    return ctx.reply(P.runCalc("sleepcycle", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}

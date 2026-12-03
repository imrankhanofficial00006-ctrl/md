// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "luckywheel",
  command: ["luckywheel"],
  category: "game",
  emoji: "🎡",
  desc: "Lucky Prize Wheel Spin Karein",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runFun("wheel", ctx.args, ctx.text, ctx.sender))
  }
}

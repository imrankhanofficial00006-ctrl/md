// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "gamermeter",
  command: ["gamermeter"],
  category: "fun",
  emoji: "🎮",
  desc: "Pro Gamer Skill Meter",
  usage: "[naam]",
  run: async (ctx) => {
    const a = Object.assign([], ctx.args, { __label: "Pro Gamer" }); return ctx.reply(P.runFun('meter', a, ctx.text, ctx.sender))
  }
}

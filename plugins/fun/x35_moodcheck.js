// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "moodcheck",
  command: ["moodcheck"],
  category: "fun",
  emoji: "😎",
  desc: "Current Mood Energy Meter",
  usage: "[naam]",
  run: async (ctx) => {
    const a = Object.assign([], ctx.args, { __label: "Mood" }); return ctx.reply(P.runFun('meter', a, ctx.text, ctx.sender))
  }
}

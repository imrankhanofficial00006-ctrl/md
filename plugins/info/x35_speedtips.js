// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "speedtips",
  command: ["speedtips"],
  category: "info",
  emoji: "⚡",
  desc: "Fast Bot Response Tips",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("⚡ *FAST BOT RESPONSE TIPS*", ["Chhoti aur clear commands bhejein, ek sath spam na karein.", "Media commands ke liye stable internet zaroori hai."], 'ℹ️ Abdul MD Info'))
  }
}

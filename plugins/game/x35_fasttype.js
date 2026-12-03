// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "fasttype",
  command: ["fasttype"],
  category: "game",
  emoji: "⌨️",
  desc: "Speed Typing Challenge",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("⌨️ *SPEED TYPING CHALLENGE*", ["Tezi se type karein: `Abdul MD WhatsApp Bot is super fast and unstoppable!`"]))
  }
}

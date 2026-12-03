// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "storystarter",
  command: ["storystarter"],
  category: "fun",
  emoji: "📖",
  desc: "Creative Story Starter",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("📖 *CREATIVE STORY STARTER*", ["Raat ke 2 baje phone par ek unknown number se message aaya: 'Darwaza mat kholna...'"]))
  }
}

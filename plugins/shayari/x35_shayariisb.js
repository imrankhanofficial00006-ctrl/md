// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayariisb",
  command: ["shayariisb"],
  category: "shayari",
  emoji: "🏔️",
  desc: "Islamabad Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🏔️ *ISLAMABAD SHAYARI*", ["Margalla ki pahadiyan, barish aur khamosh sarak — Islamabad jannat ka tukda hai."], '✦ Abdul MD Shayari Hub'))
  }
}

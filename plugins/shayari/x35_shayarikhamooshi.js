// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarikhamooshi",
  command: ["shayarikhamooshi"],
  category: "shayari",
  emoji: "🤫",
  desc: "Khamoshi Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🤫 *KHAMOSHI SHAYARI*", ["Khamoshi kamzori nahi, samajhdari ki nishani hoti hai.", "Jahan lafz be-asar ho jayein wahan chup rehna behtar hai."], '✦ Abdul MD Shayari Hub'))
  }
}

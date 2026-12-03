// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "onesided",
  command: ["onesided"],
  category: "shayari",
  emoji: "🥀",
  desc: "One-Sided Love Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🥀 *ONE-SIDED LOVE SHAYARI*", ["Ek tarfa mohabbat ki taqat hi alag hoti hai, ye do logon mein nahi bant'ti."], '✦ Abdul MD Shayari Hub'))
  }
}

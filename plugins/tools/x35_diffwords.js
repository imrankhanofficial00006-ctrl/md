// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "diffwords",
  command: ["diffwords"],
  category: "tools",
  emoji: "🔍",
  desc: "Compare Two Texts Guide",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🔍 *COMPARE TWO TEXTS GUIDE*", ["Istemal: Do lines ka farq dekhne ke liye .wordcount aur .dedupelines istemal karein"]))
  }
}

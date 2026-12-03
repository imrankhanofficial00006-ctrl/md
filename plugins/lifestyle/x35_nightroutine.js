// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "nightroutine",
  command: ["nightroutine"],
  category: "lifestyle",
  emoji: "🌙",
  desc: "Calm Night Routine",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🌙 *CALM NIGHT ROUTINE*", ["Kal ki to-do list likhein -> Phone silent/away", "10 pages book reading -> Shukr & Dua -> Sleep on time"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarishukr",
  command: ["shayarishukr"],
  category: "shayari",
  emoji: "🙏",
  desc: "Shukr Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🙏 *SHUKR SHAYARI*", ["Shukr karne walon par Allah apni neymatein aur barha deta hai."], '✦ Abdul MD Shayari Hub'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayariwaqt",
  command: ["shayariwaqt"],
  category: "shayari",
  emoji: "🕰️",
  desc: "Waqt Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🕰️ *WAQT SHAYARI*", ["Waqt kabhi ek jaisa nahi rehta,\nJo aaj hans rahe hain kal sabr ki qadar samjhenge."], '✦ Abdul MD Shayari Hub'))
  }
}

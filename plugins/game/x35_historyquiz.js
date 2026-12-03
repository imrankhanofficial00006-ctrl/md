// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "historyquiz",
  command: ["historyquiz"],
  category: "game",
  emoji: "🏛️",
  desc: "World History Quiz",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🏛️ *WORLD HISTORY QUIZ*", ["Sawal: Pakistan kis tareekh ko wajood mein aaya?\nJawab: ||14 August 1947||", "Sawal: Pehla insan chaand par kis saal utra?\nJawab: ||1969 (Neil Armstrong)||"]))
  }
}

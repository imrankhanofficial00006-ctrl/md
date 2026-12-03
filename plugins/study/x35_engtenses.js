// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "engtenses",
  command: ["engtenses"],
  category: "study",
  emoji: "⏰",
  desc: "12 English Tenses Chart",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("⏰ *12 ENGLISH TENSES CHART*", ["Present: write / am writing / have written / have been writing", "Past: wrote / was writing / had written / had been writing", "Future: will write / will be writing / will have written"], '📚 Abdul MD Study & Code'))
  }
}

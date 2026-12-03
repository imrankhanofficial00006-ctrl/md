// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "jsguide",
  command: ["jsguide"],
  category: "study",
  emoji: "🟨",
  desc: "JavaScript Quick Cheat Sheet",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🟨 *JAVASCRIPT QUICK CHEAT SHEET*", ["const/let vs var, Arrow fn: (x)=>x*2", "Array: .map(), .filter(), .reduce(), .find()", "Async: async/await + try/catch + Promise.all()"], '📚 Abdul MD Study & Code'))
  }
}

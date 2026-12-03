// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "faqbot",
  command: ["faqbot"],
  category: "info",
  emoji: "❓",
  desc: "Abdul MD Frequently Asked Questions",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("❓ *ABDUL MD FREQUENTLY ASKED QUESTIONS*", ["Q: Premium kaise milega? -> .ref se 5 doston ko refer karein (2 din connected)", "Q: .vv media kahan jata hai? -> Seedha aap ke (You) personal chat mein!"], 'ℹ️ Abdul MD Info'))
  }
}

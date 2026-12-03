// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "upworkprop",
  command: ["upworkprop"],
  category: "lifestyle",
  emoji: "💼",
  desc: "High-Reply Upwork Proposal Structure",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💼 *HIGH-REPLY UPWORK PROPOSAL STRUCTURE*", ["Line 1: Client ka masla address karein (no generic 'Dear Sir')", "Line 2: Apna exact solution + 1 relevant past sample link", "Line 3: Short question / call to action"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

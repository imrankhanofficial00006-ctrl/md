// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "resumetips",
  command: ["resumetips"],
  category: "lifestyle",
  emoji: "📄",
  desc: "ATS-Friendly Resume Tips",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📄 *ATS-FRIENDLY RESUME TIPS*", ["1 page (if <5 yrs exp), clean single-column layout", "Use action verbs + numbers ('Boosted speed by 40%')"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

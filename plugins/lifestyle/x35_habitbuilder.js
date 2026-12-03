// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "habitbuilder",
  command: ["habitbuilder"],
  category: "lifestyle",
  emoji: "🧱",
  desc: "Atomic Habits 4 Laws",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🧱 *ATOMIC HABITS 4 LAWS*", ["1. Make it Obvious | 2. Make it Attractive", "3. Make it Easy (2-min rule) | 4. Make it Satisfying"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

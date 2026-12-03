// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "stretchguide",
  command: ["stretchguide"],
  category: "lifestyle",
  emoji: "🧘",
  desc: "5-Min Full Body Stretch",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🧘 *5-MIN FULL BODY STRETCH*", ["Neck rolls 30s | Shoulder stretch 30s each", "Cat-Cow 45s | Hamstring stretch 45s | Child's pose 60s"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

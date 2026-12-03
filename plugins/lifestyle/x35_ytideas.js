// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "ytideas",
  command: ["ytideas"],
  category: "lifestyle",
  emoji: "📺",
  desc: "High-Growth YouTube Channel Niches",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📺 *HIGH-GROWTH YOUTUBE CHANNEL NICHES*", ["AI Tools & Tech Tutorials | Finance & Freelancing in Urdu", "History & Documentary Shorts | Coding Projects"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

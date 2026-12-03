// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "instagrowth",
  command: ["instagrowth"],
  category: "lifestyle",
  emoji: "📈",
  desc: "Instagram Organic Growth Checklist",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📈 *INSTAGRAM ORGANIC GROWTH CHECKLIST*", ["Reels 4x/week + Carousels 2x/week + Daily interactive Stories", "Reply to comments in first 30 min + clear niche bio"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

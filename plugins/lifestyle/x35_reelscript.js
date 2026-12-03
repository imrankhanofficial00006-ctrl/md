// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "reelscript",
  command: ["reelscript"],
  category: "lifestyle",
  emoji: "🎥",
  desc: "30-Second Viral Reel Script",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🎥 *30-SECOND VIRAL REEL SCRIPT*", ["0–3s: Strong Hook | 4–18s: 3 crisp value points with captions", "19–25s: Proof/Result | 26–30s: Save & Follow CTA"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "focusmusic",
  command: ["focusmusic"],
  category: "lifestyle",
  emoji: "🎧",
  desc: "Best Sounds for Deep Focus",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🎧 *BEST SOUNDS FOR DEEP FOCUS*", ["Lo-Fi Instrumental | Brown Noise | Rain Sounds | Binaural 40Hz"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

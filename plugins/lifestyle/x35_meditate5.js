// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "meditate5",
  command: ["meditate5"],
  category: "lifestyle",
  emoji: "🕊️",
  desc: "5-Min Mindfulness Guide",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🕊️ *5-MIN MINDFULNESS GUIDE*", ["Seedhe baithein, aankhein band karein, sirf saans par dhyan dein", "Khayal aaye to bina judge kiye wapas saans par focus layein"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

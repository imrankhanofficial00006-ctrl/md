// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "biznamegen",
  command: ["biznamegen"],
  category: "lifestyle",
  emoji: "🏷️",
  desc: "Catchy Brand Name Formulas",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🏷️ *CATCHY BRAND NAME FORMULAS*", ["Combine 2 crisp words: NexaFlow, CraftLab, PakPulse, ByteForge", "Short (5–9 letters), easy to spell, .com/.pk available"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

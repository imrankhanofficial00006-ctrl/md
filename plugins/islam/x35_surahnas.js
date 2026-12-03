// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "surahnas",
  command: ["surahnas"],
  category: "islam",
  emoji: "🛡️",
  desc: "Surah An-Nas (Waswason Se Bow)",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🛡️ *SURAH AN-NAS (WASWASON SE BOW)*", ["Shaitani waswason aur burai se hifazat ke liye subah shaam 3-3 baar parhein."], '🕌 Abdul MD Islami Hub'))
  }
}

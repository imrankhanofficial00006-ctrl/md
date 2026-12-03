// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "surahfalaq",
  command: ["surahfalaq"],
  category: "islam",
  emoji: "🛡️",
  desc: "Surah Al-Falaq (Hifazat)",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🛡️ *SURAH AL-FALAQ (HIFAZAT)*", ["Hasad, jadu aur raat ke shar se Allah ki panah mangne ki masnoon surah."], '🕌 Abdul MD Islami Hub'))
  }
}

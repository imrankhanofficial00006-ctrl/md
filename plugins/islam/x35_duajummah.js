// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "duajummah",
  command: ["duajummah"],
  category: "islam",
  emoji: "🕌",
  desc: "Jummah Ke Masnoon Aamal",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🕌 *JUMMAH KE MASNOON AAMAL*", ["1. Ghusl aur saaf libas | 2. Surah Kahf ki tilawat", "3. Kasrat se Durood Sharif | 4. Asr aur Maghrib ke darmiyan khas dua"], '🕌 Abdul MD Islami Hub'))
  }
}

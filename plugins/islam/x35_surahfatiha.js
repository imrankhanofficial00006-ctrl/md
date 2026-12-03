// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "surahfatiha",
  command: ["surahfatiha"],
  category: "islam",
  emoji: "📖",
  desc: "Surah Al-Fatiha (Umm-ul-Quran)",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📖 *SURAH AL-FATIHA (UMM-UL-QURAN)*", ["7 Ayaat — Har namaz ki har rakat mein parhi jati hai. Shifa aur hidayat ki behtareen dua hai."], '🕌 Abdul MD Islami Hub'))
  }
}

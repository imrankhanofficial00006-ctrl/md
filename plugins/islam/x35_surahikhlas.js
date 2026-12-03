// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "surahikhlas",
  command: ["surahikhlas"],
  category: "islam",
  emoji: "📖",
  desc: "Surah Al-Ikhlas (1/3 Quran)",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📖 *SURAH AL-IKHLAS (1/3 QURAN)*", ["Qul huwallahu ahad, Allahus-samad, lam yalid wa lam yulad, wa lam yakullahu kufuwan ahad.", "3 baar parhne ka sawab poore Quran ke barabar hai."], '🕌 Abdul MD Islami Hub'))
  }
}

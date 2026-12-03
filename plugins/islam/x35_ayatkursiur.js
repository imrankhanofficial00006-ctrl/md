// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "ayatkursiur",
  command: ["ayatkursiur"],
  category: "islam",
  emoji: "✨",
  desc: "Ayat-ul-Chair Ki Fazilat",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("✨ *AYAT-UL-CHAIR KI FAZILAT*", ["Surah Al-Baqarah Ayat 255 — Har farz namaz ke baad parhne wale ke liye Jannat ki basharat hai.", "Sone se pehle parhne se subah tak Allah ki hifazat rehti hai."], '🕌 Abdul MD Islami Hub'))
  }
}

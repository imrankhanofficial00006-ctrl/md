// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "duamasjid",
  command: ["duamasjid"],
  category: "islam",
  emoji: "🕌",
  desc: "Masjid Mein Dakhil Hone Ki Dua",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🕌 *MASJID MEIN DAKHIL HONE KI DUA*", ["Dakhil hote waqt: Allahummaf-tah li abwaba rahmatik.", "Nikalte waqt: Allahumma inni as'aluka min fadlik."], '🕌 Abdul MD Islami Hub'))
  }
}

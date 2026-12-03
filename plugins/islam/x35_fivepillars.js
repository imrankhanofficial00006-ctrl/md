// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "fivepillars",
  command: ["fivepillars"],
  category: "islam",
  emoji: "🕌",
  desc: "Islam Ke 5 Arkaan",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🕌 *ISLAM KE 5 ARKAAN*", ["1. Shahadah (Kalma) | 2. Namaz (5 waqt) | 3. Roza (Ramadan)", "4. Zakat (2.5%) | 5. Hajj (istita'at par)"], '🕌 Abdul MD Islami Hub'))
  }
}

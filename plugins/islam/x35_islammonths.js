// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "islammonths",
  command: ["islammonths"],
  category: "islam",
  emoji: "📅",
  desc: "12 Islamic (Hijri) Months",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📅 *12 ISLAMIC (HIJRI) MONTHS*", ["1. Muharram 2. Safar 3. Rabi-ul-Awwal 4. Rabi-us-Sani 5. Jamadi-ul-Awwal 6. Jamadi-us-Sani", "7. Rajab 8. Shaban 9. Ramadan 10. Shawwal 11. Ziqad 12. Zilhajj"], '🕌 Abdul MD Islami Hub'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "pkdialcodes",
  command: ["pkdialcodes"],
  category: "lifestyle",
  emoji: "📞",
  desc: "Pakistan City Area Codes",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📞 *PAKISTAN CITY AREA CODES*", ["Karachi: 021 | Lahore: 042 | Islamabad/Rwp: 051", "Faisalabad: 041 | Multan: 061 | Peshawar: 091 | Quetta: 081"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "pkholidays",
  command: ["pkholidays"],
  category: "lifestyle",
  emoji: "📅",
  desc: "Pakistan National Public Holidays",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📅 *PAKISTAN NATIONAL PUBLIC HOLIDAYS*", ["5 Feb Kashmir Day | 23 Mar Pakistan Day | 1 May Labour Day", "14 Aug Independence Day | 9 Nov Iqbal Day | 25 Dec Quaid Day + Eid/Ashura"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

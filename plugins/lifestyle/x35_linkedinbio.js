// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "linkedinbio",
  command: ["linkedinbio"],
  category: "lifestyle",
  emoji: "💼",
  desc: "LinkedIn Headline Formula",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💼 *LINKEDIN HEADLINE FORMULA*", ["[Role] | Helping [Audience] achieve [Result] | [Top 3 Skills]"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

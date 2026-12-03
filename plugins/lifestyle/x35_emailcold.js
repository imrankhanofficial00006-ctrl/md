// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "emailcold",
  command: ["emailcold"],
  category: "lifestyle",
  emoji: "📧",
  desc: "Short Cold Email Template",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📧 *SHORT COLD EMAIL TEMPLATE*", ["Subject: Quick idea for [Company]\nHi [Name], noticed [specific gap]. I helped [X] achieve [result]. Open to a 5-min look?"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

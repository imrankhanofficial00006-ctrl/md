// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "emergencyfund",
  command: ["emergencyfund"],
  category: "lifestyle",
  emoji: "🛡️",
  desc: "Emergency Fund Target Guide",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🛡️ *EMERGENCY FUND TARGET GUIDE*", ["Kam az kam 3 se 6 mahine ke zaroori kharch alag safe account mein rakhein"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

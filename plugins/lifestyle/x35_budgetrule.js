// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "budgetrule",
  command: ["budgetrule"],
  category: "lifestyle",
  emoji: "💰",
  desc: "50/30/20 Personal Budget Rule",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💰 *50/30/20 PERSONAL BUDGET RULE*", ["50% Needs (Bills, Food, Rent) | 30% Wants | 20% Savings & Investing"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

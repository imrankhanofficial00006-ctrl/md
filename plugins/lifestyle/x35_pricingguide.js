// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "pricingguide",
  command: ["pricingguide"],
  category: "lifestyle",
  emoji: "💰",
  desc: "How to Price Your Services",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💰 *HOW TO PRICE YOUR SERVICES*", ["Never underprice just to compete — charge for value & speed", "Hourly for open tasks, fixed milestone price for defined projects"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

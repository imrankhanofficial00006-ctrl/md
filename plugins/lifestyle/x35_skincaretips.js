// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "skincaretips",
  command: ["skincaretips"],
  category: "lifestyle",
  emoji: "✨",
  desc: "Simple Daily Skincare Routine",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("✨ *SIMPLE DAILY SKINCARE ROUTINE*", ["Subah: Gentle Cleanser + Moisturizer + SPF 50 Sunscreen", "Raat: Cleanser + Hydrating Moisturizer (pani khoob piyein)"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "brandtips",
  command: ["brandtips"],
  category: "lifestyle",
  emoji: "🎨",
  desc: "Strong Personal Branding Tips",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🎨 *STRONG PERSONAL BRANDING TIPS*", ["Pick 2 colors + 1 clean font across all profiles", "Share helpful insights 3x/week consistently"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

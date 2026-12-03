// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "biryanirecipe",
  command: ["biryanirecipe"],
  category: "lifestyle",
  emoji: "🍛",
  desc: "Quick Chicken Biryani Steps",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🍛 *QUICK CHICKEN BIRYANI STEPS*", ["1. Golden pyaz + adrak lehsan + tamatar + biryani masala + chicken bhoon lein", "2. 70% boiled basmati chawal ki Tea lagayein + zarda rang + pudina", "3. 15 min halki aanch par dam dein!"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

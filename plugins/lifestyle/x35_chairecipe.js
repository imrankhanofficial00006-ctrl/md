// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "chairecipe",
  command: ["chairecipe"],
  category: "lifestyle",
  emoji: "☕",
  desc: "Perfect Doodh Patti Chai Recipe",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("☕ *PERFECT DOODH PATTI CHAI RECIPE*", ["1 cup doodh + 1/4 cup pani + 1 tsp patti + elaichi + cheeni", "Halki aanch par 4–5 min achi tarah paka kar phenti lagayein!"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

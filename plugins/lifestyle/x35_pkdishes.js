// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "pkdishes",
  command: ["pkdishes"],
  category: "lifestyle",
  emoji: "🍛",
  desc: "Famous Pakistani Dishes",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🍛 *FAMOUS PAKISTANI DISHES*", ["Sindhi/Karachi Biryani, Lahori Karahi, Nihari, Haleem, Paye", "Chapli Kabab, Sajji, Pulao, Halwa Puri, Gol Gappay, Gulab Jamun"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

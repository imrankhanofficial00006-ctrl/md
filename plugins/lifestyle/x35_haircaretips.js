// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "haircaretips",
  command: ["haircaretips"],
  category: "lifestyle",
  emoji: "💇",
  desc: "Healthy Hair Care Tips",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💇 *HEALTHY HAIR CARE TIPS*", ["Hafte mein 2 dafa mild shampoo + natural oil massage", "Bohat garam pani aur excessive heat styling se bachein"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

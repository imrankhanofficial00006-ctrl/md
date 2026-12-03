// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "pktravel",
  command: ["pktravel"],
  category: "lifestyle",
  emoji: "🏔️",
  desc: "Top Tourist Places in Pakistan",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🏔️ *TOP TOURIST PLACES IN PAKISTAN*", ["Hunza Valley, Skardu, Swat, Fairy Meadows, Naran Kaghan", "Murree, Kumrat Valley, Hingol National Park, Mohenjo-daro"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

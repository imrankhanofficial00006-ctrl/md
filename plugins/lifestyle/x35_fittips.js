// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "fittips",
  command: ["fittips"],
  category: "lifestyle",
  emoji: "💪",
  desc: "Daily Fitness Golden Tips",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💪 *DAILY FITNESS GOLDEN TIPS*", ["Rozana 30 min brisk walk ya workout karein", "7–8 ghante ki neend aur 3L pani zaroor piyein", "Cheeni aur fried junk food kam karein"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "slogangen",
  command: ["slogangen"],
  category: "lifestyle",
  emoji: "✨",
  desc: "Powerful Brand Slogan Ideas",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("✨ *POWERFUL BRAND SLOGAN IDEAS*", ["Built for Speed, Designed for You. | Quality You Can Trust.", "Turning Ideas Into Impact. | Smart Solutions, Every Day."], '💪 Abdul MD Lifestyle & Biz'))
  }
}

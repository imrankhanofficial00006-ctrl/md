// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "fiverrgig",
  command: ["fiverrgig"],
  category: "lifestyle",
  emoji: "🟢",
  desc: "Winning Fiverr Gig Formula",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🟢 *WINNING FIVERR GIG FORMULA*", ["Clear keyword-rich Title + Clean bold Thumbnail", "3 clear packages (Basic/Standard/Pro) + FAQ + fast response"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

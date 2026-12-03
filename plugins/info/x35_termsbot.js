// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "termsbot",
  command: ["termsbot"],
  category: "info",
  emoji: "📜",
  desc: "Bot Usage Terms",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📜 *BOT USAGE TERMS*", ["Spamming, abuse ya bot overload karne par automatic ban ho sakta hai."], 'ℹ️ Abdul MD Info'))
  }
}

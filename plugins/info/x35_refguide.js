// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "refguide",
  command: ["refguide"],
  category: "info",
  emoji: "🎁",
  desc: "Free Premium Referral Guide",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🎁 *FREE PREMIUM REFERRAL GUIDE*", ["1. .ref se apna code lein | 2. Dost .redeem <CODE> kare", "3. Dost .connectwa se 2 din connected rahe | 4. 5 valid refs = 30 Din Premium!"], 'ℹ️ Abdul MD Info'))
  }
}

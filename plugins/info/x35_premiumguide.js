// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "premiumguide",
  command: ["premiumguide"],
  category: "info",
  emoji: "💎",
  desc: "Premium VIP Features Guide",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💎 *PREMIUM VIP FEATURES GUIDE*", ["VIP Commands: .proai .aicode .ytsummarize .cvgen .proposalpro .qrpro .shorturl .ttspro", "Check status: .premmenu ya .ref"], 'ℹ️ Abdul MD Info'))
  }
}

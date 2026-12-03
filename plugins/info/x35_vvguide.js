// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "vvguide",
  command: ["vvguide"],
  category: "info",
  emoji: "🔓",
  desc: "View-Once (.vv) Private Saver Guide",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🔓 *VIEW-ONCE (.VV) PRIVATE SAVER GUIDE*", ["Kisi bhi View-Once photo/video/voice par reply kar ke .vv likhein.", "Media open chat mein nahi balke seedha aap ke (You) personal chat mein upload hogi!"], 'ℹ️ Abdul MD Info'))
  }
}

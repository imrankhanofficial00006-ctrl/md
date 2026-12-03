// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "autoviewguide",
  command: ["autoviewguide"],
  category: "info",
  emoji: "👁️",
  desc: "AutoView Guide (Premium & Owner)",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("👁️ *AUTOVIEW GUIDE (PREMIUM & OWNER)*", ["Premium users & Owner .autoview on likhein -> Har aane wala View-Once khud aap ke (You) personal chat mein upload hoga!"], '💎 Abdul MD Premium'))
  }
}

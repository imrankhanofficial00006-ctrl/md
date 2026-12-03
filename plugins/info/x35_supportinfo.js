// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')
const config = require('../../config.js')

module.exports = {
  name: "supportinfo",
  command: ["supportinfo"],
  category: "info",
  emoji: "📞",
  desc: "Bot Support & Contact Info",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📞 *BOT SUPPORT & CONTACT INFO*", [`Official Owner Number: +${config.OWNER_NUMBER}`, `Contact: https://wa.me/${config.OWNER_NUMBER}`, "Report any bug using .report <message>"], 'ℹ️ Abdul MD Info'))
  }
}

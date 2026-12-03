// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "wastatus",
  command: ["wastatus"],
  category: "shayari",
  emoji: "💬",
  desc: "WhatsApp Short Status Lines",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("💬 *WHATSAPP SHORT STATUS LINES*", ["Sabr aur shukr — zindagi ke do sab se bare hathiyar.", "Log kya kahenge ye soch kar apne khwab mat chhorna."], '✦ Abdul MD Shayari Hub'))
  }
}

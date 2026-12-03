// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "pairingguide",
  command: ["pairingguide"],
  category: "info",
  emoji: "🔗",
  desc: "WhatsApp Pairing Site Guide",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🔗 *WHATSAPP PAIRING SITE GUIDE*", ["1. Pairing portal kholein -> Link with Code ya QR chunein", "2. Number country code ke sath daalein (923xxx)", "3. WhatsApp > Linked Devices > Link with phone number mein code daalein!"], 'ℹ️ Abdul MD Info'))
  }
}

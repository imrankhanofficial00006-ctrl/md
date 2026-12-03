// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "dnsguide",
  command: ["dnsguide"],
  category: "study",
  emoji: "🌍",
  desc: "DNS Record Types Explained",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🌍 *DNS RECORD TYPES EXPLAINED*", ["A (IPv4) | AAAA (IPv6) | CNAME (Alias)", "MX (Mail Server) | TXT (SPF/DKIM verification) | NS (Nameserver)"], '📚 Abdul MD Study & Code'))
  }
}

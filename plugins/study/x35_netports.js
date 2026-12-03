// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "netports",
  command: ["netports"],
  category: "study",
  emoji: "🌐",
  desc: "Common Network Ports List",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🌐 *COMMON NETWORK PORTS LIST*", ["22 SSH | 53 DNS | 80 HTTP | 443 HTTPS", "3306 MySQL | 5432 PostgreSQL | 6379 Redis | 27017 MongoDB", "25/587 SMTP | 21 FTP | 3389 RDP"], '📚 Abdul MD Study & Code'))
  }
}

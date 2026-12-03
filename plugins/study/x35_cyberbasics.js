// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "cyberbasics",
  command: ["cyberbasics"],
  category: "study",
  emoji: "🛡️",
  desc: "Cybersecurity Fundamentals",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🛡️ *CYBERSECURITY FUNDAMENTALS*", ["CIA Triad: Confidentiality, Integrity, Availability", "Defense: 2FA, HTTPS/TLS, parameterized SQL, least privilege", "Never hardcode API keys or passwords in public repos"], '📚 Abdul MD Study & Code'))
  }
}

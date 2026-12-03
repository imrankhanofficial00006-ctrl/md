// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "clientreply",
  command: ["clientreply"],
  category: "lifestyle",
  emoji: "💬",
  desc: "Professional Client Reply Templates",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💬 *PROFESSIONAL CLIENT REPLY TEMPLATES*", ["'Thanks for reaching out! I reviewed your brief and can deliver this within X days. Shall we confirm the scope?'"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

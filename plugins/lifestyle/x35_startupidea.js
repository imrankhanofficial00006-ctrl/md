// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "startupidea",
  command: ["startupidea"],
  category: "lifestyle",
  emoji: "💡",
  desc: "Low-Investment Digital Business Ideas",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💡 *LOW-INVESTMENT DIGITAL BUSINESS IDEAS*", ["WhatsApp Automation & Bots | Short-Form Video Editing Agency", "Local SEO for Clinics/Restaurants | Niche E-commerce Store"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "apiguide",
  command: ["apiguide"],
  category: "study",
  emoji: "🔌",
  desc: "REST API Design Best Practices",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🔌 *REST API DESIGN BEST PRACTICES*", ["GET read, POST create, PUT replace, PATCH update, DELETE remove", "Use plural nouns (/api/users/42), JSON bodies, proper status codes", "Secure with Bearer JWT, rate limiting & input validation"], '📚 Abdul MD Study & Code'))
  }
}

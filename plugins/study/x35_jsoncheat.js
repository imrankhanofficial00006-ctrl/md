// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "jsoncheat",
  command: ["jsoncheat"],
  category: "study",
  emoji: "📋",
  desc: "JSON Syntax Rules",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📋 *JSON SYNTAX RULES*", ["Double quotes ONLY for keys & strings", "Types: string, number, boolean, null, array, object", "No trailing commas, no comments in strict JSON"], '📚 Abdul MD Study & Code'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aitranslateur",
  command: ["aitranslateur"],
  category: "ai",
  emoji: "🌐",
  desc: "AI Roman Urdu / English Translator",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("🌐 *AI ROMAN URDU / ENGLISH TRANSLATOR*", "Translate the text accurately into natural Roman Urdu (or English if already Urdu).", ctx.text, ctx.prefix, ctx.command))
  }
}

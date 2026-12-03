// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "vocabdaily",
  command: ["vocabdaily"],
  category: "study",
  emoji: "📖",
  desc: "Daily Power English Vocabulary",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📖 *DAILY POWER ENGLISH VOCABULARY*", ["Resilient: Mushkilat ke baad jaldi sambhalne wala", "Pragmatic: Amli aur haqeeqat-pasand", "Eloquent: Khubsurat aur asar-dar bolne wala"], '📚 Abdul MD Study & Code'))
  }
}

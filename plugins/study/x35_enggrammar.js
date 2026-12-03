// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "enggrammar",
  command: ["enggrammar"],
  category: "study",
  emoji: "📘",
  desc: "English Grammar Golden Rules",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📘 *ENGLISH GRAMMAR GOLDEN RULES*", ["Subject-Verb agreement: He goes, They go", "Articles: 'a' (consonant sound), 'an' (vowel sound), 'the' (specific)", "Active voice is clearer and stronger than passive voice"], '📚 Abdul MD Study & Code'))
  }
}

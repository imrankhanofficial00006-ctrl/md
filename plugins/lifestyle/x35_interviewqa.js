// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "interviewqa",
  command: ["interviewqa"],
  category: "lifestyle",
  emoji: "🎤",
  desc: "Top Job Interview Questions",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🎤 *TOP JOB INTERVIEW QUESTIONS*", ["1. Tell me about yourself (Present-Past-Future)", "2. Biggest project & measurable impact | 3. Why this role?"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

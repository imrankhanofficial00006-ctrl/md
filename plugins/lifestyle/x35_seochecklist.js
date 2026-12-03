// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "seochecklist",
  command: ["seochecklist"],
  category: "lifestyle",
  emoji: "🔎",
  desc: "Website SEO Quick Checklist",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🔎 *WEBSITE SEO QUICK CHECKLIST*", ["Fast load (<2s) + Mobile friendly + HTTPS", "Keyword in H1, Title, Meta Desc + Clean URLs + Quality backlinks"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

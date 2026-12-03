// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "tiktokhooks",
  command: ["tiktokhooks"],
  category: "lifestyle",
  emoji: "🎬",
  desc: "Viral First-3-Second Video Hooks",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🎬 *VIRAL FIRST-3-SECOND VIDEO HOOKS*", ["'99% log ye ghalti karte hain...' | 'Ye 1 free tool aap ka waqt bacha dega!'", "'Agar aap 2026 mein ye seekh lein to...'"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

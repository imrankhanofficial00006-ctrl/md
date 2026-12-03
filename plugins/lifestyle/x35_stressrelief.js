// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "stressrelief",
  command: ["stressrelief"],
  category: "lifestyle",
  emoji: "🌿",
  desc: "Instant 4-7-8 Stress Relief",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🌿 *INSTANT 4-7-8 STRESS RELIEF*", ["4 sec naak se saans lein -> 7 sec rokein -> 8 sec munh se chhorein", "4 dafa repeat karein — dil ki dhadkan foran calm ho jayegi"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "instabio",
  command: ["instabio"],
  category: "shayari",
  emoji: "📱",
  desc: "Instagram Bio Ideas",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("📱 *INSTAGRAM BIO IDEAS*", ["🚀 Building dreams | ☕ Chai Powered | 📍 Pakistan", "🎨 Visionary Mind | 💼 Work Hard, Stay Humble | ✨ 2026"], '✦ Abdul MD Shayari Hub'))
  }
}

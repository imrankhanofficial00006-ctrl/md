// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "pkcities",
  command: ["pkcities"],
  category: "lifestyle",
  emoji: "🇵🇰",
  desc: "Major Cities of Pakistan",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🇵🇰 *MAJOR CITIES OF PAKISTAN*", ["Karachi (Sindh), Lahore (Punjab), Islamabad (Capital)", "Rawalpindi, Faisalabad, Multan, Peshawar, Quetta, Sialkot, Gujranwala"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

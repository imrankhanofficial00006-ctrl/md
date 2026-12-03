// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "freelancetips",
  command: ["freelancetips"],
  category: "lifestyle",
  emoji: "💻",
  desc: "Freelancing Success Tips (PK)",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💻 *FREELANCING SUCCESS TIPS (PK)*", ["Ek high-demand skill pakrein (Web, AI, Video, Design, SEO)", "Portfolio banayein -> Consistent proposals -> On-time delivery"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

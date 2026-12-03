// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "sidehustle",
  command: ["sidehustle"],
  category: "lifestyle",
  emoji: "🚀",
  desc: "Top Side Hustles for Students",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🚀 *TOP SIDE HUSTLES FOR STUDENTS*", ["Canva Templates | Freelance Writing/Translation | Social Media Mgmt", "Web/Bot Development | Online Tutoring | Print-on-Demand"], '💪 Abdul MD Lifestyle & Biz'))
  }
}

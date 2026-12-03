// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "dpcaptions",
  command: ["dpcaptions"],
  category: "shayari",
  emoji: "📸",
  desc: "Cool DP Captions",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("📸 *COOL DP CAPTIONS*", ["Less perfection, more authenticity. ✨", "Silence speaks louder when your work makes the noise. 🔥", "Keep shining, the world needs your light. 🌟"], '✦ Abdul MD Shayari Hub'))
  }
}

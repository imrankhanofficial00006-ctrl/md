// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarichai",
  command: ["shayarichai"],
  category: "shayari",
  emoji: "☕",
  desc: "Chai Lovers Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("☕ *CHAI LOVERS SHAYARI*", ["Ishq bhi zaroori hai magar chai se zyada nahi,\nChai ka ek ghont har thakan mita deta hai.", "Subah ki pehli chai aur shaam ki tanhai,\nDono mein bas sukoon hi sukoon hai."], '✦ Abdul MD Shayari Hub'))
  }
}

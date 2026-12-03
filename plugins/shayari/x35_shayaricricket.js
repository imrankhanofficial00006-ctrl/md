// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayaricricket",
  command: ["shayaricricket"],
  category: "shayari",
  emoji: "🏏",
  desc: "Cricket Lovers Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🏏 *CRICKET LOVERS SHAYARI*", ["Cricket sirf khel nahi, Pakistan ki dhadkan aur junoon hai!", "Aakhri ball par chhakka aur stadium ka shor — yahi asli ishq hai!"], '✦ Abdul MD Shayari Hub'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayariramadan",
  command: ["shayariramadan"],
  category: "shayari",
  emoji: "✨",
  desc: "Ramadan Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("✨ *RAMADAN SHAYARI*", ["Rehmaton aur barkaton ka mahina aaya hai,\nHar dil mein noor aur sukoon chhaya hai. Ramadan Mubarak!"], '✦ Abdul MD Shayari Hub'))
  }
}

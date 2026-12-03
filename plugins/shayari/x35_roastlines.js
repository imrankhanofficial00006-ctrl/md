// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "roastlines",
  command: ["roastlines"],
  category: "shayari",
  emoji: "🔥",
  desc: "Funny Friendly Roast Lines",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🔥 *FUNNY FRIENDLY ROAST LINES*", ["Tera dimagh bilkul brand new hai — kyunke aaj tak istemal hi nahi hua! 😂", "Tu itna slow hai ke teri shadow bhi tujhse aage nikal jati hai! 😅"], '✦ Abdul MD Shayari Hub'))
  }
}

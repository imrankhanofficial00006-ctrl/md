// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarigym",
  command: ["shayarigym"],
  category: "shayari",
  emoji: "🏋️",
  desc: "Gym & Fitness Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🏋️ *GYM & FITNESS SHAYARI*", ["Dard sirf kuch din ka hai, magar fit body ka fakhr hamesha ka!", "Bahane chhoro, pasina bahao — apna best version khud banao."], '✦ Abdul MD Shayari Hub'))
  }
}

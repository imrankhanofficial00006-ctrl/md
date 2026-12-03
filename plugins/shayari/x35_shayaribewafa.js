// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayaribewafa",
  command: ["shayaribewafa"],
  category: "shayari",
  emoji: "🥀",
  desc: "Bewafa Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🥀 *BEWAFA SHAYARI*", ["Waade itne kiye ke umar bhar nibhayenge,\nMagar pehle hi mod par raasta badal liya.", "Bewafai ka gila nahi tumse,\nBas bharosa tootne ka afsos rahega.", "Jin par sab se zyada yaqeen tha,\nUnhi ne sikhaya kisi par bharosa mat karna."], '✦ Abdul MD Shayari Hub'))
  }
}

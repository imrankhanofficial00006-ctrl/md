// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "punjabitappay",
  command: ["punjabitappay"],
  category: "shayari",
  emoji: "🥁",
  desc: "Punjabi Tappay & Boliyan",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🥁 *PUNJABI TAPPAY & BOLIYAN*", ["Kothe te aa mahiya, milna taan mil aa ke nahi taan khasman nu kha mahiya!", "Baari barsi khatan gaya si, khat ke liyanda fita — yaaran di yaari da mul koi na!"], '✦ Abdul MD Shayari Hub'))
  }
}

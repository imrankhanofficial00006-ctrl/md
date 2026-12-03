// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "sigmaurdu",
  command: ["sigmaurdu"],
  category: "shayari",
  emoji: "🐺",
  desc: "Sigma Mindset Lines",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🐺 *SIGMA MINDSET LINES*", ["Bheed ka hissa mat bano, apna raasta khud banao. Calm mind, sharp focus."], '✦ Abdul MD Shayari Hub'))
  }
}

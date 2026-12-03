// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "gmquotes",
  command: ["gmquotes"],
  category: "shayari",
  emoji: "☀️",
  desc: "Good Morning Quotes",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("☀️ *GOOD MORNING QUOTES*", ["Har nayi subah ek naya mauqa hai behtar banne ka. Good Morning! ☀️"], '✦ Abdul MD Shayari Hub'))
  }
}

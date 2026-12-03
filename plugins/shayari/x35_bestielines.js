// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "bestielines",
  command: ["bestielines"],
  category: "shayari",
  emoji: "👯",
  desc: "Best Friend Lines",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("👯 *BEST FRIEND LINES*", ["Bestie wo hai jo aap ke bina bole samajh jaye ke mood kharab hai!"], '✦ Abdul MD Shayari Hub'))
  }
}

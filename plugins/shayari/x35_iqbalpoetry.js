// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "iqbalpoetry",
  command: ["iqbalpoetry"],
  category: "shayari",
  emoji: "🦅",
  desc: "Allama Iqbal Poetry",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🦅 *ALLAMA IQBAL POETRY*", ["Khudi ko kar buland itna ke har taqdeer se pehle,\nKhuda bande se khud pooche bata teri raza kya hai.", "Sitaron se aage jahan aur bhi hain,\nAbhi ishq ke imtihan aur bhi hain.", "Nahi tera nasheman qasr-e-sultani ke gumbad par,\nTu shaheen hai basera kar pahadon ki chattanon mein."], '✦ Abdul MD Shayari Hub'))
  }
}

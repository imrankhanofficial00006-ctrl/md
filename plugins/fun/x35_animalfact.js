// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "animalfact",
  command: ["animalfact"],
  category: "fun",
  emoji: "🐙",
  desc: "Cool Animal Fact",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🐙 *COOL ANIMAL FACT*", ["Octopus ke 3 dil aur 9 dimagh hote hain!", "Honeybees dance kar ke doosri bees ko phoolon ka pata batati hain!"]))
  }
}

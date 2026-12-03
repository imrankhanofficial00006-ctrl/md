// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "dadjokeur",
  command: ["dadjokeur"],
  category: "fun",
  emoji: "😂",
  desc: "Clean Dad Jokes",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("😂 *CLEAN DAD JOKES*", ["Doctor: Aap ko neend nahi aati? Mareez: Nahi, sirf raat ko! 😂", "Computer thanda kyun rehta hai? Kyunke uske andar Windows khuli hoti hain! 💻"]))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "complimentme",
  command: ["complimentme"],
  category: "fun",
  emoji: "🌟",
  desc: "Feel-Good Compliment",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌟 *FEEL-GOOD COMPLIMENT*", ["Aap ki positive energy poora room roshan kar deti hai! ✨", "Aap jaisa sacha aur meharban dost har kisi ko nahi milta! 💎", "Aap ki muskurahat kisi ka bhi din bana sakti hai! 😊"]))
  }
}

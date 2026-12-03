// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "thanklines",
  command: ["thanklines"],
  category: "shayari",
  emoji: "💐",
  desc: "Thank You Messages",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("💐 *THANK YOU MESSAGES*", ["Aap ki madad aur mohabbat ka dil ki gehraiyon se shukriya! Allah aap ko khush rakhe."], '✦ Abdul MD Shayari Hub'))
  }
}

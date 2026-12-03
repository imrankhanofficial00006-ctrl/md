// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "sorrylines",
  command: ["sorrylines"],
  category: "shayari",
  emoji: "🙏",
  desc: "Heartfelt Sorry Messages",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🙏 *HEARTFELT SORRY MESSAGES*", ["Meri ghalti thi aur main dil se maafi chahta hoon. Aap ki narazgi bardasht nahi hoti."], '✦ Abdul MD Shayari Hub'))
  }
}

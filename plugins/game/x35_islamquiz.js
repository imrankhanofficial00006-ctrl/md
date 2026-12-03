// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "islamquiz",
  command: ["islamquiz"],
  category: "game",
  emoji: "🕌",
  desc: "Islamic Knowledge Quiz",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🕌 *ISLAMIC KNOWLEDGE QUIZ*", ["Sawal: Quran Majeed mein kitni Surahs hain?\nJawab: ||114 Surahs||", "Sawal: Islam ke kitne arkaan (pillars) hain?\nJawab: ||5 Arkaan||"]))
  }
}

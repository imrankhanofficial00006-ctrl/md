// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "riddleur",
  command: ["riddleur"],
  category: "fun",
  emoji: "🤔",
  desc: "Roman Urdu Paheliyan",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🤔 *ROMAN URDU PAHELIYAN*", ["Wo kya cheez hai jo jitni zyada sukhati hai utni hi geeli hoti jati hai? (Jawab: Tauliya / Towel)", "Wo kya hai jo hamesha aata hai magar kabhi pahunchta nahi? (Jawab: Kal / Tomorrow)"]))
  }
}

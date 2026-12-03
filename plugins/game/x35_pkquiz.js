// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "pkquiz",
  command: ["pkquiz"],
  category: "game",
  emoji: "🇵🇰",
  desc: "Pakistan GK Quiz",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🇵🇰 *PAKISTAN GK QUIZ*", ["Sawal: Pakistan ka qaumi phool kaunsa hai?\nJawab: ||Jasmine (Chambeli)||", "Sawal: Pakistan ka qaumi khel kaunsa hai?\nJawab: ||Field Hockey||"]))
  }
}
